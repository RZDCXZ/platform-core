import {
  BadRequestException,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { errCodes } from 'src/common';
import { BaseDeleteDto } from 'src/common/base-delete.dto';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { ProjectService } from 'src/project/project.service';

import { CreateProviderDto } from './dto/create-provider.dto';
import { ListProviderQuery } from './dto/list-provider.dto';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { Provider, ProviderDocument } from './entities/provider.entity';

const changeDto = (dto: ListProviderQuery) => {
  const { withDeleted, onlyDeleted, ...rest } = dto;
  return {
    ...rest,
    ...(!withDeleted && { deleteAt: { $exists: false } }),
    ...(onlyDeleted && { deleteAt: { $exists: true } }),
  };
};

@Injectable()
export class ProviderService {
  constructor(
    @InjectModel(Provider.name)
    private readonly ProviderModel: Model<ProviderDocument>,
    private readonly projectService: ProjectService,
  ) {}

  async checkProject(projectId: string) {
    const project = await this.projectService.get(projectId);
    if (!project) {
      throw new BadRequestException({
        code: errCodes.PROJECT_NOT_FOUND,
        message: `Project ${projectId} not found.`,
        details: [
          {
            field: 'projectId',
            message: `Project ${projectId} not found.`,
          },
        ],
      });
    }
  }

  async create(createDto: CreateProviderDto): Promise<ProviderDocument> {
    await this.checkProject(createDto.projectId);
    const created = new this.ProviderModel(createDto);
    return created.save();
  }

  count(query: ListProviderQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.ProviderModel.countDocuments(filter).exec();
  }

  list(query: ListProviderQuery): Promise<ProviderDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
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
    if (updateDto.projectId) {
      await this.checkProject(updateDto.projectId);
    }
    return this.ProviderModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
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
            field: 'providerId',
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
            field: 'providerId',
            message: `Provider ${providerId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.ProviderModel.findByIdAndUpdate(
      providerId,
      {
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }
}
