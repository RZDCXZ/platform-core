import {
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { BaseDeleteDto } from "src/common/base-delete.dto";
import { changeProjectDto } from "src/common/change-project-dto";
import { buildMongooseQuery } from "src/lib/mongoose-helper";

import { CreateProviderDto } from "./dto/create-provider.dto";
import { ListProviderQuery } from "./dto/list-provider.dto";
import { UpdateProviderQuotasDto } from "./dto/update-provider-quotas.dto";
import { UpdateProviderStatusDto } from "./dto/update-provider-status.dto";
import { UpdateProviderDto } from "./dto/update-provider.dto";
import { ProviderQuotaConfigDoc } from "./entities/provider-quotas.entity";
import { Provider, ProviderDocument } from "./entities/provider.entity";

@Injectable()
export class ProviderService {
  constructor(
    @InjectModel(Provider.name)
    private readonly ProviderModel: Model<ProviderDocument>,
  ) {}

  async create(createDto: CreateProviderDto): Promise<ProviderDocument> {
    const created = new this.ProviderModel(changeProjectDto(createDto));
    return created.save();
  }

  count(query: ListProviderQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeProjectDto(query));
    return this.ProviderModel.countDocuments(filter).exec();
  }

  list(query: ListProviderQuery): Promise<ProviderDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeProjectDto(query));
    return this.ProviderModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(providerId: string): Promise<ProviderDocument | null> {
    return this.ProviderModel.findById(providerId).exec();
  }

  async update(
    id: string,
    updateDto: UpdateProviderDto,
  ): Promise<ProviderDocument | null> {
    return this.ProviderModel.findByIdAndUpdate(
      id,
      changeProjectDto(updateDto),
      {
        new: true,
      },
    ).exec();
  }

  async updateStatus(
    providerId: string,
    updateStatusDto: UpdateProviderStatusDto,
  ) {
    return this.ProviderModel.findByIdAndUpdate(providerId, updateStatusDto, {
      new: true,
    }).exec();
  }

  async getQuotas(
    providerId: string,
  ): Promise<ProviderQuotaConfigDoc | undefined> {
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
    return provider.quotas;
  }

  async updateQuotas(
    providerId: string,
    updateQuotasDto: UpdateProviderQuotasDto,
  ) {
    return this.ProviderModel.findByIdAndUpdate(
      providerId,
      { $set: { quotas: updateQuotasDto } },
      {
        new: true,
      },
    ).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.ProviderModel.findByIdAndUpdate(id, deleteDto).exec();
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
