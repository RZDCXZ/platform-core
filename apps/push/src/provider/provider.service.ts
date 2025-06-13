import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
  BadRequestException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { lodash } from "@repo/ts-utils/lodash";
import { isMongoId } from "class-validator";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { EmailType } from "src/message/entities/message.entity";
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
import { ChannelType } from "./entities/channel-config/channel-config.entity";
import {
  Provider,
  ProviderDocument,
  ProviderType,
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

  async create(createDto: CreateProviderDto): Promise<ProviderDocument> {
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

  get(searchCriteria: string): Promise<ProviderDocument | null> {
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
    return Promise.resolve(null);
  }

  async update(
    searchCriteria: string,
    updateDto: UpdateProviderDto,
  ): Promise<ProviderDocument | null> {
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
    if (!updated) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
    return updated;
  }

  async updateStatus(
    searchCriteria: string,
    updateStatusDto: UpdateProviderStatusDto,
  ) {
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
    if (!updated) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
    return updated;
  }

  async delete(searchCriteria: string, deleteDto: BaseDeleteDto) {
    const provider = await this.get(searchCriteria);
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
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
    return Promise.resolve(null);
  }

  async restore(searchCriteria: string) {
    let provider: ProviderDocument | null = null;
    if (isMongoId(searchCriteria)) {
      provider = await this.ProviderModel.findById(searchCriteria);
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        provider = await this.ProviderModel.findOne(query);
      }
    }
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
    if (!provider.deleteBy || !provider.deleteAt) {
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
    return this.ProviderModel.findByIdAndUpdate(
      provider.id,
      {
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }

  async getQuotas(searchCriteria: string): Promise<Quotas[]> {
    let provider: ProviderDocument | null = null;
    if (isMongoId(searchCriteria)) {
      provider = await this.ProviderModel.findById(searchCriteria);
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        provider = await this.ProviderModel.findOne(query);
      }
    }
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
    const channelConfig = provider.channelConfig || {};
    const quotas: Quotas[] = [];
    if (channelConfig.sms) {
      quotas.push({
        type: ChannelType.SMS,
        limit: channelConfig.sms.limit,
        used: channelConfig.sms.used ?? 0,
        reset: channelConfig.sms.reset,
      });
    }
    if (channelConfig.marketSms) {
      quotas.push({
        type: ChannelType.MKTSMS,
        limit: channelConfig.marketSms.limit,
        used: channelConfig.marketSms.used ?? 0,
        reset: channelConfig.marketSms.reset,
      });
    }
    if (channelConfig.email) {
      quotas.push({
        type: ChannelType.EMAIL,
        limit: channelConfig.email.limit,
        used: channelConfig.email.used ?? 0,
        reset: channelConfig.email.reset,
      });
    }
    if (channelConfig.marketEmail) {
      quotas.push({
        type: ChannelType.MKTEMAIL,
        limit: channelConfig.marketEmail.limit,
        used: channelConfig.marketEmail.used ?? 0,
        reset: channelConfig.marketEmail.reset,
      });
    }
    return quotas;
  }

  async updateQuotas(
    searchCriteria: string,
    updateQuotasDto: UpdateProviderQuotasDto,
  ): Promise<Quotas> {
    let provider: ProviderDocument | null = null;
    if (isMongoId(searchCriteria)) {
      provider = await this.ProviderModel.findById(searchCriteria);
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        provider = await this.ProviderModel.findOne(query);
      }
    }
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
    const channelConfig = provider.channelConfig || {};
    switch (updateQuotasDto.type) {
      case ChannelType.SMS:
        if (channelConfig.sms) {
          channelConfig.sms.limit = updateQuotasDto.limit;
          channelConfig.sms.used = updateQuotasDto.used;
          channelConfig.sms.reset = updateQuotasDto.reset;
        }
        break;
      case ChannelType.MKTSMS:
        if (channelConfig.marketSms) {
          channelConfig.marketSms.limit = updateQuotasDto.limit;
          channelConfig.marketSms.used = updateQuotasDto.used;
          channelConfig.marketSms.reset = updateQuotasDto.reset;
        }
        break;
      case ChannelType.EMAIL:
        if (channelConfig.email) {
          channelConfig.email.limit = updateQuotasDto.limit;
          channelConfig.email.used = updateQuotasDto.used;
          channelConfig.email.reset = updateQuotasDto.reset;
        }
        break;
      case ChannelType.MKTEMAIL:
        if (channelConfig.marketEmail) {
          channelConfig.marketEmail.limit = updateQuotasDto.limit;
          channelConfig.marketEmail.used = updateQuotasDto.used;
          channelConfig.marketEmail.reset = updateQuotasDto.reset;
        }
        break;
      default:
        break;
    }
    await provider.save();
    return updateQuotasDto;
  }

  async updateChannel(
    searchCriteria: string,
    channelType: string,
    updateChannelDto: UpdateProviderChannelDto,
  ): Promise<ProviderDocument> {
    let provider: ProviderDocument | null = null;
    if (isMongoId(searchCriteria)) {
      provider = await this.ProviderModel.findById(searchCriteria);
    } else {
      const parts = searchCriteria.split(":");
      if (parts.length === 2) {
        const [prop, value] = parts;
        const query = { [prop as string]: value };
        provider = await this.ProviderModel.findOne(query);
      }
    }
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${searchCriteria} not found.`,
        details: [
          {
            field: "searchCriteria",
            message: `Provider ${searchCriteria} not found.`,
          },
        ],
      });
    }
    const channelConfig = provider.channelConfig || {};
    switch (channelType) {
      case ChannelType.SMS:
        if (!updateChannelDto.sms) {
          throw new BadRequestException({
            code: errCodes.VALIDATION_FAILED,
            message: "sms cannot be empty",
            details: [
              {
                field: "sms",
                message: "sms cannot be empty",
              },
            ],
          });
        }
        channelConfig.sms = updateChannelDto.sms;
        break;
      case ChannelType.MKTSMS:
        if (!updateChannelDto.marketSms) {
          throw new BadRequestException({
            code: errCodes.VALIDATION_FAILED,
            message: "marketSms cannot be empty",
            details: [
              {
                field: "marketSms",
                message: "marketSms cannot be empty",
              },
            ],
          });
        }
        channelConfig.marketSms = updateChannelDto.marketSms;
        break;
      case ChannelType.EMAIL:
        if (!updateChannelDto.email) {
          throw new BadRequestException({
            code: errCodes.VALIDATION_FAILED,
            message: "email cannot be empty",
            details: [
              {
                field: "email",
                message: "email cannot be empty",
              },
            ],
          });
        }
        channelConfig.email = updateChannelDto.email;
        break;
      case ChannelType.MKTEMAIL:
        if (!updateChannelDto.marketEmail) {
          throw new BadRequestException({
            code: errCodes.VALIDATION_FAILED,
            message: "marketEmail cannot be empty",
            details: [
              {
                field: "marketEmail",
                message: "marketEmail cannot be empty",
              },
            ],
          });
        }
        channelConfig.marketEmail = updateChannelDto.marketEmail;
        break;
      default:
        throw new BadRequestException({
          code: errCodes.VALIDATION_FAILED,
          message: `unsupported channelType: ${channelType}`,
          details: [
            {
              field: "channelType",
              message: `unsupported channelType: ${channelType}`,
            },
          ],
        });
    }
    provider.channelConfig = channelConfig;
    await provider.save();
    return provider;
  }
  /**
   * 检查签名是否在指定项目的供应商配置中存在
   * @param projectId
   * @param signature
   * @returns
   */
  async checkSignatureByProjectId(
    projectId: string,
    signature: string,
    channelType: ChannelType,
  ): Promise<boolean> {
    const providers = await this.ProviderModel.find(
      {
        project: projectId,
        type: { $in: [ProviderType.HUOSHANYUN, ProviderType.ALIYUN] },
        deleteBy: { $exists: false },
      },
      {
        channelConfig: 1,
        _id: 0,
      },
    ).lean();
    switch (channelType) {
      case ChannelType.SMS:
        return providers.some(
          (provider) =>
            Array.isArray(provider.channelConfig?.sms?.signatures) &&
            provider.channelConfig.sms.signatures.includes(signature),
        );
      case ChannelType.MKTSMS:
        return providers.some(
          (provider) =>
            Array.isArray(provider.channelConfig?.marketSms?.signatures) &&
            provider.channelConfig.marketSms.signatures.includes(signature),
        );
    }
    return false;
  }
  /**
   * 通过模板ID和签名获取供应商
   * @param templateId
   * @param signature
   * @returns
   */
  async getByTemplateIdAndSignature(
    channelType: ChannelType,
    templateId: string,
    signature: string,
  ): Promise<ProviderDocument | null> {
    const template = await this.SMSTemplateModel.findOne(
      {
        _id: templateId,
        deleteBy: { $exists: false },
      },
      {
        provider: 1,
        _id: 0,
      },
    ).lean();
    if (!template) {
      return null;
    }
    const provider = await this.ProviderModel.findOne({
      _id: template.provider.id,
      deleteBy: { $exists: false },
    }).lean();
    if (!provider) {
      return null;
    }
    if (
      (channelType == ChannelType.SMS &&
        provider.channelConfig?.sms?.signatures.includes(signature)) ||
      (channelType == ChannelType.MKTEMAIL &&
        provider.channelConfig?.marketSms?.signatures.includes(signature))
    ) {
      return provider;
    }

    return null;
  }
  /**
   * 通过邮件类型获取提供商
   * @param  emailType
   * @returns
   */
  async getByEmailType(emailType: EmailType): Promise<ProviderDocument | null> {
    //随机获取一个符合条件的提供商
    const [provider] = await this.ProviderModel.aggregate([
      {
        $match: {
          type: emailType,
          deleteBy: { $exists: false },
        },
      },
      { $sample: { size: 1 } },
    ]);
    return provider;
  }
}
