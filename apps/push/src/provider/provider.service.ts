import {
  BadRequestException,
  ConflictException,
  Injectable,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { lodash } from "@repo/ts-utils/lodash";
import { isMongoId } from "class-validator";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import {
  SMSTemplate,
  SMSTemplateDocument,
} from "src/sms-template/entities/sms-template.entity";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ListProviderQuery } from "./dto/list-provider.dto";
import { UpdateProviderChannelDto } from "./dto/update-provider-channel.dto";
import { UpdateProviderQuotasDto } from "./dto/update-provider-quotas.dto";
import { UpdateProviderStatusDto } from "./dto/update-provider-status.dto";
import { UpdateProviderDto } from "./dto/update-provider.dto";
import {
  ChannelType,
  channelTypeToField,
} from "./entities/channel-config/channel-config.entity";
import {
  Provider,
  ProviderDocument,
  ProviderStatus,
} from "./entities/provider.entity";
import { Quotas } from "./entities/quotas.entity";

const buildQueryFilter = (query: ListProviderQuery) => {
  const { channelType: _channelType, ...rest } = query;
  const channelType = _channelType
    ? typeof _channelType === "string"
      ? [_channelType]
      : _channelType
    : undefined;
  const orConditions: unknown[] = [];
  if (channelType && channelType.length) {
    channelType.forEach((type) => {
      switch (type) {
        case ChannelType.SMS:
          orConditions.push({ "channelConfig.sms": { $exists: true } });
          break;
        case ChannelType.MKTSMS:
          orConditions.push({ "channelConfig.marketSms": { $exists: true } });
          break;
        case ChannelType.EMAIL:
          orConditions.push({ "channelConfig.email": { $exists: true } });
          break;
        case ChannelType.MKTEMAIL:
          orConditions.push({ "channelConfig.marketEmail": { $exists: true } });
          break;
        case ChannelType.APPPUSH:
          orConditions.push({ "channelConfig.appPush": { $exists: true } });
          break;
        default:
          break;
      }
    });
  }
  const {
    limit = 10,
    sort,
    offset = 0,
    filter: _filter,
  } = buildMongooseQuery(rest);
  const filter = !lodash.isEmpty(orConditions)
    ? {
        ..._filter,
        $or: orConditions,
      }
    : _filter;
  return {
    limit,
    sort,
    offset,
    filter,
  };
};

@Injectable()
export class ProviderService {
  constructor(
    @InjectModel(Provider.name)
    private readonly ProviderModel: Model<ProviderDocument>,
    @InjectModel(SMSTemplate.name)
    private readonly SMSTemplateModel: Model<SMSTemplateDocument>,
  ) {}

  /**
   * 检查key的唯一性，不管是否处于删除状态
   * @param key 要检查的key
   * @param projectId 项目ID
   * @param excludeId 排除的文档ID（用于更新时排除自身）
   * @returns 如果key已存在则抛出ConflictException
   */
  private async checkKeyUniqueness(
    key: string,
    projectId: string,
    excludeId?: string,
  ): Promise<void> {
    const query: { key: string; project: string; _id?: { $ne: string } } = {
      key,
      project: projectId,
    };

    // 如果提供了excludeId，则排除该文档
    if (excludeId) {
      query._id = { $ne: excludeId };
    }

    const existingProvider = await this.ProviderModel.findOne(query).exec();

    if (existingProvider) {
      throw new ConflictException({
        code: errCodes.DUPLICATE,
        message: `Provider with key '${key}' already exists in this project`,
        details: [
          {
            field: "key",
            message: `Provider with key '${key}' already exists in this project`,
          },
        ],
      });
    }
  }

  async create(createDto: CreateProviderDto): Promise<ProviderDocument> {
    // 检查key的唯一性
    await this.checkKeyUniqueness(createDto.key, createDto.project);

    const created = new this.ProviderModel(createDto);
    return created.save();
  }

  count(query: ListProviderQuery): Promise<number> {
    const { filter } = buildQueryFilter(query);
    return this.ProviderModel.countDocuments(filter).exec();
  }

  list(query: ListProviderQuery): Promise<ProviderDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildQueryFilter(query);
    return this.ProviderModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  async get(searchCriteria: string): Promise<ProviderDocument | null> {
    if (isValidObjectId(searchCriteria)) {
      return this.ProviderModel.findById(searchCriteria).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value }; // 构造查询条件
        return this.ProviderModel.findOne(query).exec();
      }
    }
    return null;
  }

  async update(
    searchCriteria: string,
    updateDto: UpdateProviderDto,
  ): Promise<ProviderDocument | null> {
    // 获取现有文档
    const existingProvider = await this.get(searchCriteria);
    if (!existingProvider) {
      return null;
    }

    // 如果更新包含key字段，检查key的唯一性
    if (updateDto.key && updateDto.key !== existingProvider.key) {
      await this.checkKeyUniqueness(
        updateDto.key,
        updateDto.project || existingProvider.project.toString(),
        existingProvider.id.toString(),
      );
    }

    let updated: ProviderDocument | null = null;
    if (isMongoId(searchCriteria)) {
      updated = await this.ProviderModel.findByIdAndUpdate(
        searchCriteria,
        updateDto,
        {
          new: true,
        },
      );
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        updated = await this.ProviderModel.findOneAndUpdate(query, updateDto, {
          new: true,
        });
      }
    }
    return updated;
  }

  async updateStatus(
    searchCriteria: string,
    updateStatusDto: UpdateProviderStatusDto,
  ): Promise<ProviderDocument | null> {
    let updated: ProviderDocument | null = null;
    if (isMongoId(searchCriteria)) {
      updated = await this.ProviderModel.findByIdAndUpdate(
        searchCriteria,
        updateStatusDto,
        {
          new: true,
        },
      );
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        updated = await this.ProviderModel.findOneAndUpdate(
          query,
          updateStatusDto,
          {
            new: true,
          },
        );
      }
    }
    return updated;
  }

  async delete(
    searchCriteria: string,
    deleteDto: BaseDeleteDto,
  ): Promise<ProviderDocument | null> {
    if (isMongoId(searchCriteria)) {
      return this.ProviderModel.findByIdAndUpdate(searchCriteria, deleteDto, {
        new: true,
      }).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.ProviderModel.findOneAndUpdate(query, deleteDto, {
          new: true,
        }).exec();
      }
    }
    return null;
  }

  async restore(searchCriteria: string): Promise<ProviderDocument | null> {
    const provider = await this.get(searchCriteria);
    if (provider && (!provider.deleteBy || !provider.deleteAt)) {
      throw new PreconditionFailedException({
        code: errCodes.PROVIDER_CANNOT_RESTORE,
        message: `Provider ${searchCriteria} is not deleted and cannot be restored.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} is not in a deleted state.`,
          },
        ],
      });
    }

    const updateQuery = {
      $unset: {
        deleteBy: 1,
        deleteAt: 1,
      },
    };
    if (isMongoId(searchCriteria)) {
      return this.ProviderModel.findByIdAndUpdate(searchCriteria, updateQuery, {
        new: true,
      }).exec();
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        return this.ProviderModel.findOneAndUpdate(query, updateQuery, {
          new: true,
        }).exec();
      }
    }
    // 如果既不是有效的 ObjectId 也不是 prop:value 格式，返回 null
    return null;
  }

  async getQuotas(searchCriteria: string): Promise<Quotas[]> {
    const provider = await this.get(searchCriteria);
    const channelConfig = provider?.channelConfig || {};
    const quotas: Quotas[] = [];
    for (const type of Object.values(ChannelType)) {
      const key = channelTypeToField[type];
      if (!key) continue;
      const config = channelConfig[key];
      if (config) {
        quotas.push({
          type,
        });
      }
    }
    return quotas;
  }

  async updateQuotas(
    searchCriteria: string,
    updateQuotasDto: UpdateProviderQuotasDto,
  ): Promise<Quotas> {
    const provider = await this.get(searchCriteria);
    await provider?.save();
    return updateQuotasDto;
  }

  async updateChannel(
    searchCriteria: string,
    channelType: string,
    updateChannelDto: UpdateProviderChannelDto,
  ): Promise<ProviderDocument | null> {
    const provider = await this.get(searchCriteria);
    if (provider) {
      const channelConfig = provider.channelConfig || {};
      const field = channelTypeToField[channelType];
      if (!field) {
        throw new BadRequestException({
          code: errCodes.VALIDATION_FAILED,
          message: "channelType is invalid",
          details: [
            {
              field: "channelType",
              message: "channelType is invalid",
            },
          ],
        });
      } else if (!updateChannelDto[field]) {
        throw new BadRequestException({
          code: errCodes.VALIDATION_FAILED,
          message: `${field} cannot be empty`,
          details: [
            {
              field,
              message: `${field} cannot be empty`,
            },
          ],
        });
      }

      channelConfig[field] = updateChannelDto[field];
      provider.channelConfig = channelConfig;
      return provider.save();
    }
    return null;
  }

  /**
   * 通过模板ID获取供应商
   * @param templateId
   * @returns
   */
  async getByTemplateId(
    channelType: ChannelType,
    templateId: string,
  ): Promise<Provider | null> {
    const template = await this.SMSTemplateModel.findOne(
      {
        _id: templateId,
        deleteBy: { $exists: false },
      },
      {
        provider: 1,
        _id: 0,
      },
    ).exec();
    if (!template) {
      return null;
    }
    if (
      ((channelType == ChannelType.SMS &&
        template.provider.channelConfig?.sms?.enabled) ||
        (channelType == ChannelType.MKTSMS &&
          template.provider.channelConfig?.marketSms?.enabled)) &&
      template.provider.status === ProviderStatus.ENABLED &&
      !template.provider.deleteBy &&
      !template.provider.deleteAt
    ) {
      return template.provider;
    }
    return null;
  }

  /**
   * 通过邮件类型和项目id获取提供商
   * @param  emailType
   * @returns
   */
  async getByEmailType(
    channelType: "email" | "marketEmail",
    projectId: string,
  ): Promise<ProviderDocument | null> {
    //随机获取一个符合条件的提供商
    const channelKey = `channelConfig.${channelType}`; // 为 "email" 或 "marketEmail"
    const [providerRaw] = await this.ProviderModel.aggregate([
      {
        $match: {
          project: projectId,
          status: ProviderStatus.ENABLED,
          deleteBy: { $exists: false },
          [channelKey]: {
            $exists: true,
            $ne: null,
          }, // 动态字段筛选
        },
      },
      { $sample: { size: 1 } },
    ]).exec();
    const provider = providerRaw
      ? {
          ...providerRaw,
          id: providerRaw._id.toString(),
        }
      : null;
    return provider;
  }

  /**
   * 根据设备平台获取支持的AppPush提供商
   * @param projectId 项目ID
   * @param devicePlatform 设备平台 (ios, android, harmonyos)
   * @returns 支持该平台的提供商
   */
  async getAppPushProviderByPlatform(
    projectId: string,
    devicePlatform: string,
  ): Promise<ProviderDocument | null> {
    // 根据设备平台构建查询条件
    let platformQuery = {};
    switch (devicePlatform?.toLowerCase()) {
      case "ios":
        platformQuery = { "channelConfig.appPush.ios.enabled": true };
        break;
      case "android":
        platformQuery = { "channelConfig.appPush.android.enabled": true };
        break;
      case "harmonyos":
        platformQuery = { "channelConfig.appPush.harmony.enabled": true };
        break;
      default:
        return null;
    }

    const provider = await this.ProviderModel.findOne({
      project: projectId,
      status: ProviderStatus.ENABLED,
      deleteBy: { $exists: false },
      "channelConfig.appPush": {
        $exists: true,
        $ne: null,
      },
      ...platformQuery,
    }).exec();

    return provider;
  }

  /**
   * 检查提供商是否支持指定的设备平台
   * @param provider 提供商对象
   * @param devicePlatform 设备平台 (ios, android, harmonyos)
   * @returns 是否支持该平台
   */
  isProviderSupportPlatform(
    provider: Provider | ProviderDocument,
    devicePlatform: string,
  ): boolean {
    const appPushConfig = provider.channelConfig?.appPush || {};

    switch (devicePlatform?.toLowerCase()) {
      case "ios":
        return appPushConfig.ios?.enabled || false;
      case "android":
        return appPushConfig.android?.enabled || false;
      case "harmonyos":
        return appPushConfig.harmony?.enabled || false;
      default:
        return false;
    }
  }
}
