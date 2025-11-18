import { getProject } from "@haivivi/push-sdk-ts-fetch";
import { InjectQueue } from "@nestjs/bull";
import { forwardRef, Inject, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { isUserName } from "@repo/shared-module/common/validate";
import { aesEncrypt } from "@repo/ts-utils/crypt";
import { countTailZero, isNumber } from "@repo/ts-utils/number";
import { getScope } from "@repo/ts-utils/string";
import { Queue } from "bull";
import { isEmail } from "class-validator";
import Debug from "debug";
import { Model } from "mongoose";

import { settings } from "src/config";
import {
  ACTION_SYNC_RECIPIENT,
  JOB_SYNC_RECIPIENT,
} from "src/config/constants";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { NamespaceService } from "src/namespace";
import { SyncRecipientStatus } from "src/namespace/entities/sync-recipient.entity";

import { CreateUserDto } from "./dto/create-user.dto";
import { ListUserQuery } from "./dto/list-user.dto";
import { RestrictUserRolesDto } from "./dto/restrict-user-roles.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import {
  Identity,
  User,
  UserDocument,
  UserHiddenField,
} from "./entities/user.entity";

const debug = Debug("auth:user:service");

function wrapFilter(filter: any) {
  if (filter.registerRegion && isNumber(filter.registerRegion)) {
    const c = countTailZero(Number(filter.registerRegion));
    if (c > 0) {
      filter.registerRegion = {
        $gte: filter.registerRegion,
        $lt: String(Number(filter.registerRegion) + 10 ** c),
      };
    }
  }
  return filter;
}

function changeDto(dto: CreateUserDto | UpdateUserDto) {
  const { ns } = dto;
  const scope = ns ? getScope(ns) : "";

  return {
    ...dto,
    ...(ns && { ns }),
    ...(scope && { scope }),
  };
}

function changeQuery(dto: ListUserQuery) {
  const { phone, ...rest } = dto;

  if (phone) {
    return {
      ...rest,
      phoneEncrypted: aesEncrypt(
        phone,
        settings.crypto.secret,
        settings.crypto.salt,
      ),
    };
  } else {
    return dto;
  }
}

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectQueue(JOB_SYNC_RECIPIENT)
    private readonly syncRecipientQueue: Queue,
    @Inject(forwardRef(() => NamespaceService))
    private readonly namespaceService: NamespaceService,
  ) {}

  async create(createDto: CreateUserDto) {
    debug("create user with %o", createDto);
    const createdUser = new this.userModel(changeDto(createDto));
    const savedUser = await createdUser.save();
    // Sync user to push service asynchronously without blocking
    this.syncUserToPush(savedUser).catch((error) => {
      console.error("Failed to sync user to push service:", error);
    });
    return savedUser;
  }

  count(query: ListUserQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeQuery(query));
    return this.userModel.countDocuments(wrapFilter(filter)).exec();
  }

  list(query: ListUserQuery): Promise<UserDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeQuery(query));
    return this.userModel
      .find(wrapFilter(filter))
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(
    id: string,
    select: Partial<Record<UserHiddenField, boolean>> = {},
  ): Promise<UserDocument> {
    const query = this.userModel.findById(id);
    if (select.password) {
      query.select("+_password");
    }

    return query.exec();
  }

  async update(id: string, updateDto: UpdateUserDto): Promise<UserDocument> {
    // Get original user data before update
    const originalUser = await this.userModel.findById(id).exec();

    const updatedUser = await this.userModel
      .findByIdAndUpdate(id, changeDto(updateDto), { new: true })
      .exec();

    if (updatedUser && originalUser) {
      // Only sync if phone or email changed
      const phoneChanged =
        updateDto.phone !== undefined && originalUser.phone !== updateDto.phone;
      const emailChanged =
        updateDto.email !== undefined && originalUser.email !== updateDto.email;

      if (phoneChanged || emailChanged) {
        // Sync user to push service asynchronously without blocking
        this.syncUserToPush(updatedUser).catch((error) => {
          console.error("Failed to sync user to push service:", error);
        });
      }
    }

    return updatedUser;
  }

  /**
   * 更新用户登录 IP 相关信息
   * @param loginIp string
   * @returns
   */
  updateIp(id: string, loginIp: string): Promise<UserDocument> {
    return this.userModel
      .findByIdAndUpdate(
        id,
        {
          lastLoginIp: loginIp,
          lastSeenAt: new Date(),
        },
        { new: true },
      )
      .exec();
  }

  /**
   * 更新用户认证信息
   * @param identity Identity
   * @returns
   */
  updateIdentity(
    id: string,
    identity: Pick<Identity, "name" | "type">,
  ): Promise<UserDocument> {
    return this.userModel
      .findByIdAndUpdate(id, {
        identity: {
          ...identity,
          verifyAt: new Date(),
          verified: true,
        },
      })
      .exec();
  }

  upsert(user: CreateUserDto) {
    return this.userModel
      .findOneAndUpdate({ username: user.username }, changeDto(user), {
        upsert: true,
        new: true,
      })
      .exec();
  }

  delete(id: string) {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  /**
   * 获取用户信息
   * @param login username or email
   * @returns
   */
  findByLogin(login: string): Promise<UserDocument> {
    return this.userModel
      .findOne({ $or: [{ username: login }, { email: login }] })
      .exec();
  }

  /**
   * 手机号获取用户信息
   */
  findByLoginWithPhone(
    phone: string,
    dialingPrefix: string,
    scope: string,
  ): Promise<UserDocument> {
    const phoneEncrypted = aesEncrypt(
      phone,
      settings.crypto.secret,
      settings.crypto.salt,
    );
    return this.userModel
      .findOne({
        phoneEncrypted,
        dialingPrefix,
        scope,
      })
      .exec();
  }

  /**
   * 邮箱获取用户信息
   */
  findByLoginWithEmail(email: string, scope: string): Promise<UserDocument> {
    return this.userModel
      .findOne({
        email,
        scope,
      })
      .exec();
  }

  /**
   * 【慎用！！】获取用户信息（包含密码）
   * @param login username, email, phone with dialing prefix
   * @returns
   */
  findByLoginWithPassword(login: string, scope: string): Promise<UserDocument> {
    if (isEmail(login)) {
      return this.userModel
        .findOne({
          email: login,
          scope,
        })
        .select("_password")
        .exec();
    } else if (isUserName(login)) {
      return this.userModel
        .findOne({
          username: login,
          scope,
        })
        .select("_password")
        .exec();
    } else {
      const [dialingPrefix, phone] = login.split("-", 2);

      const phoneEncrypted = aesEncrypt(
        phone,
        settings.crypto.secret,
        settings.crypto.salt,
      );

      return this.userModel
        .findOne({
          phoneEncrypted,
          dialingPrefix: dialingPrefix,
          scope,
        })
        .select("_password")
        .exec();
    }
  }

  /**
   * 【慎用！！】获取用户信息（包含密码和认证）
   * @param id user id
   * @returns
   */
  findByIdWithPassword(id: string): Promise<UserDocument> {
    return this.userModel.findById(id).select("+_password").exec();
  }

  async restrictRoles(
    nsScope: string,
    dto: RestrictUserRolesDto,
  ): Promise<void> {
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

    // 更新符合条件的文档，保留符合条件的角色
    await this.userModel.updateMany(
      {
        ns: { $regex: `^${nsScope}(?:/.*)?$` },
      },
      [
        {
          $set: {
            roles: {
              $filter: {
                input: "$roles", // 当前的角色列表
                as: "role",
                cond: filterCondition, // 保留在 dto.roles 中或匹配正则的角色
              },
            },
          },
        },
      ],
    );
  }

  /**
   * Sync individual user to push service based on namespace configuration
   * @param user UserDocument
   */
  private async syncUserToPush(user: UserDocument): Promise<void> {
    // Get namespace configuration by scope
    const namespace = await this.namespaceService.getByFullPath(user.scope);

    // Check if sync recipient is enabled and has project key
    if (
      !namespace ||
      namespace.syncRecipient?.status !== SyncRecipientStatus.OPEN ||
      !namespace.syncRecipient?.pushProjectKey
    ) {
      return;
    }

    // Get project info from push service
    const projectRes = await getProject({
      path: {
        searchCriteria: `key:${namespace.syncRecipient.pushProjectKey}`,
      },
    });

    // Use existing queue and action, just pass single user as array
    await this.syncRecipientQueue.add(
      ACTION_SYNC_RECIPIENT,
      {
        projectId: projectRes.data.id,
        recipients: [
          {
            id: user.id,
            phone: user.phone,
            email: user.email,
            lang: user.language,
          },
        ],
      },
      {
        attempts: 3,
      },
    );

    debug(`User ${user.id} synced to push project ${projectRes.data.id}`);
  }
}
