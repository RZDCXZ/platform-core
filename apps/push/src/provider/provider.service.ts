import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { lodash } from "@repo/ts-utils/lodash";
import { isMongoId } from "class-validator";
import { isValidObjectId, Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ListProviderQuery } from "./dto/list-provider.dto";
import { UpdateProviderStatusDto } from "./dto/update-provider-status.dto";
import { UpdateProviderDto } from "./dto/update-provider.dto";
import { ChannelType } from "./entities/channel-config/channel-config.entity";
import { Provider, ProviderDocument } from "./entities/provider.entity";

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
        detail: [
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
        detail: [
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
        detail: [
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

  async restore(providerId: string) {
    const provider = await this.ProviderModel.findById(providerId);
    if (!provider) {
      throw new NotFoundException({
        code: errCodes.PROVIDER_NOT_FOUND,
        message: `Provider ${providerId} not found.`,
        details: [
          {
            field: "providerId",
            message: `Provider ${providerId} not found.`,
          },
        ],
      });
    }
    if (!provider?.deleteBy || !provider?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.PROVIDER_CANNOT_RESTORE,
        message: `Provider ${providerId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "providerId",
            message: `Provider ${providerId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.ProviderModel.findByIdAndUpdate(
      providerId,
      {
        $unset: {
          deleteBy: 1,
          deleteAt: 1,
        },
      },
      { new: true },
    ).exec();
  }
}
