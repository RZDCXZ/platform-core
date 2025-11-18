import { getProject } from "@haivivi/push-sdk-ts-fetch";
import { InjectQueue } from "@nestjs/bull";
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Queue } from "bull";
import { isObjectIdOrHexString, Model } from "mongoose";

import { errCodes } from "src/common";
import { settings } from "src/config";
import {
  ACTION_SYNC_RECIPIENT,
  JOB_SYNC_RECIPIENT,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { UserService } from "src/user";

import { CreateNamespaceDto } from "./dto/create-namespace.dto";
import { ListNamespaceQuery } from "./dto/list-namespace.dto";
import { RestrictNamespaceRolesDto } from "./dto/restrict-namespace-roles.dto";
import { UpdateNamespaceDto } from "./dto/update-namespace.dto";
import { EmailStatus } from "./entities/email.entity";
import { Namespace, NamespaceDocument } from "./entities/namespace.entity";
import { PhoneQuickAuthStatus } from "./entities/phone-quick-auth.entity";
import { SmsStatus } from "./entities/sms.entity";
import { SyncRecipientStatus } from "./entities/sync-recipient.entity";

const changeUpdateDto = (updateDto: UpdateNamespaceDto) => {
  const unsetFields: any = {};
  if (updateDto?.email?.status === EmailStatus.CLOSED) {
    updateDto.email = undefined;
    updateDto["email.status"] = EmailStatus.CLOSED;
    unsetFields["email.transporter"] = "";
    unsetFields["email.nodemailer"] = "";
    unsetFields["email.postmark"] = "";
  }
  if (updateDto?.sms?.status === SmsStatus.CLOSED) {
    updateDto.sms = undefined;
    updateDto["sms.status"] = SmsStatus.CLOSED;
    unsetFields["sms.transporter"] = "";
    unsetFields["sms.aliyun"] = "";
    unsetFields["sms.volc"] = "";
  }
  if (updateDto?.phoneQuickAuth?.status === PhoneQuickAuthStatus.CLOSED) {
    updateDto.phoneQuickAuth = undefined;
    updateDto["phoneQuickAuth.status"] = SmsStatus.CLOSED;
    unsetFields["phoneQuickAuth.transporter"] = "";
    unsetFields["phoneQuickAuth.jiGuang"] = "";
  }
  return {
    $set: updateDto,
    $unset: unsetFields,
  };
};

@Injectable()
export class NamespaceService {
  private readonly passwordRegExp: RegExp;
  constructor(
    @InjectModel(Namespace.name)
    private readonly namespaceModel: Model<NamespaceDocument>,
    @InjectQueue(JOB_SYNC_RECIPIENT)
    private readonly syncRecipientQueue: Queue,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
  ) {
    this.passwordRegExp = new RegExp(settings.passwordRegExpString);
  }

  create(createDto: CreateNamespaceDto) {
    const createdNamespace = new this.namespaceModel(createDto);
    return createdNamespace.save();
  }

  count(query: ListNamespaceQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.namespaceModel.countDocuments(filter).exec();
  }

  list(query: ListNamespaceQuery): Promise<NamespaceDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.namespaceModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(idOrNs: string): Promise<NamespaceDocument> {
    if (isObjectIdOrHexString(idOrNs)) {
      return this.namespaceModel.findOne({ _id: idOrNs }).exec();
    }
    return this.getByFullPath(idOrNs);
  }

  async update(
    id: string,
    updateDto: UpdateNamespaceDto,
  ): Promise<NamespaceDocument> {
    //取得当前命名空间
    const currNamespace = await this.namespaceModel.findById(id).exec();
    const updateResult = this.namespaceModel
      .findByIdAndUpdate(id, changeUpdateDto(updateDto), { new: true })
      .exec();

    //如果开启了同步收件人功能并且与当前数据库里的命名空间的同步收件人状态不一致，则需要同步
    if (
      updateResult &&
      updateDto.syncRecipient?.status === SyncRecipientStatus.OPEN
    ) {
      //只要开启的时候 pushProjectKey是否存在
      const projectRes = await getProject({
        path: {
          searchCriteria: `key:${updateDto.syncRecipient?.pushProjectKey}`,
        },
      });

      if (!projectRes) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${updateDto.syncRecipient.pushProjectKey} not found.`,
          details: [
            {
              field: "projectId",
              message: `Project ${updateDto.syncRecipient.pushProjectKey} not found.`,
            },
          ],
        });
      }
      if (
        updateDto.syncRecipient?.status !== currNamespace.syncRecipient?.status
      ) {
        //如果开启状态从false变成true，则需要同步
        await this.syncRecipient(currNamespace.key, projectRes.data.id);
      }
    }
    return updateResult;
  }

  upsert(namespace: CreateNamespaceDto) {
    const filter = { key: namespace.key };
    if (namespace.parent) {
      filter["parent"] = namespace.parent;
    }
    return this.namespaceModel
      .findOneAndUpdate(filter, namespace, {
        upsert: true,
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.namespaceModel.findByIdAndDelete(id).exec();
  }

  getByFullPath(path: string): Promise<NamespaceDocument> {
    let ns = path;
    let parent = null;
    const index = path.lastIndexOf("/");
    if (index >= 0) {
      parent = path.substring(0, index);
      ns = path.substring(index + 1);
    }
    return this.namespaceModel
      .findOne({
        key: ns,
        parent,
      })
      .exec();
  }

  passwordValidate(password: string, regExpStr?: string, field?: string) {
    let regexp: RegExp;
    if (regExpStr) {
      regexp = new RegExp(regExpStr);
    } else {
      regexp = this.passwordRegExp;
    }

    if (!regexp.test(password)) {
      throw new BadRequestException({
        code: errCodes.WEAK_PASSWORD,
        message: "Password do not match the regex",
        details: [
          {
            message: "Password do not match the regex",
            field: field || "password",
          },
        ],
      });
    }
  }

  async restrictRoles(id: string, dto: RestrictNamespaceRolesDto) {
    // 准备过滤条件
    let filterCondition: any = { $in: ["$$role", dto.roles] };

    // 如果提供了保留角色的正则表达式
    if (dto.retainRoleRegexes && dto.retainRoleRegexes.length > 0) {
      // 创建一个OR条件，满足任一正则或在dto.roles中的角色都会被保留
      filterCondition = {
        $or: [
          filterCondition,
          ...dto.retainRoleRegexes.map((regex) => ({
            $regexMatch: {
              input: "$$role",
              regex,
            },
          })),
        ],
      };
    }

    // 更新父命名空间
    const ns = await this.namespaceModel.findByIdAndUpdate(
      id,
      [
        {
          $set: {
            registerDefaultRoles: {
              $filter: {
                input: "$registerDefaultRoles",
                as: "role",
                cond: filterCondition,
              },
            },
          },
        },
        {
          $set: {
            registerDefaultRoles: {
              $concatArrays: [
                "$registerDefaultRoles",
                {
                  $filter: {
                    input: dto.roles,
                    as: "role",
                    cond: {
                      $not: { $in: ["$$role", "$registerDefaultRoles"] },
                    },
                  },
                },
              ],
            },
          },
        },
      ],
      { new: true },
    );

    if (ns) {
      // 更新子命名空间
      await this.namespaceModel.updateMany(
        {
          parent: { $regex: `^${ns.ns}(?:/.*)?$` },
        },
        [
          {
            $set: {
              registerDefaultRoles: {
                $filter: {
                  input: "$registerDefaultRoles",
                  as: "role",
                  cond: {
                    $or: [
                      { $in: ["$$role", dto.roles] },
                      ...(dto.retainRoleRegexes?.map((regex) => ({
                        $regexMatch: {
                          input: "$$role",
                          regex,
                        },
                      })) || []),
                    ],
                  },
                },
              },
            },
          },
        ],
      );
    }
  }

  /**
   * 根据 scope获取需要同步的收件人分批同步到pushProjectKey对应的项目的收件人
   * @param syncDto
   * @param scope
   */
  async syncRecipient(scope: string, projectId: string) {
    // 通过递归方法按批次发送收件人信息到消息队列
    await this.sendRecipientToMq(0, projectId, scope);
  }

  /**
   * 按批次查询收件人信息，并发送到消息队列
   * @param offset
   * @param pushProjectKey
   * @param scope
   */
  async sendRecipientToMq(offset: number, projectId: string, scope: string) {
    const limit = 1000; // 每次查询的数量
    if (!scope) {
      // 没有 scope，不同步
      return;
    }
    const query = {
      _offset: offset,
      _limit: limit,
      scope: [scope],
    };
    const result = (await this.userService.list(query))?.map((user) => ({
      id: user.id,
      phone: user.phone,
      email: user.email,
      lang: user.language,
    }));
    if (result) {
      // 如果结果数量达到1000，则继续递归调用，直到结果数量小于1000
      if (result?.length) {
        await this.syncRecipientQueue.add(
          ACTION_SYNC_RECIPIENT,
          {
            projectId,
            recipients: result,
          },
          {
            attempts: 3,
          },
        );
        if (result.length === limit) {
          // 继续递归
          await this.sendRecipientToMq(offset + limit, projectId, scope);
        }
      }
    }
  }
}
