import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isObjectIdOrHexString, Model } from "mongoose";

import { errCodes } from "src/common";
import { settings } from "src/config";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateNamespaceDto } from "./dto/create-namespace.dto";
import { ListNamespaceQuery } from "./dto/list-namespace.dto";
import { RestrictNamespaceRolesDto } from "./dto/restrict-namespace-roles.dto";
import { UpdateNamespaceDto } from "./dto/update-namespace.dto";
import { EmailStatus } from "./entities/email.entity";
import { Namespace, NamespaceDocument } from "./entities/namespace.entity";
import { PhoneQuickAuthStatus } from "./entities/phone-quick-auth.entity";
import { SmsStatus } from "./entities/sms.entity";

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

  update(
    id: string,
    updateDto: UpdateNamespaceDto,
  ): Promise<NamespaceDocument> {
    return this.namespaceModel
      .findByIdAndUpdate(id, changeUpdateDto(updateDto), { new: true })
      .exec();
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
          parent: { $regex: `^${ns.ns}(?:\/.*)?$` },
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
}
