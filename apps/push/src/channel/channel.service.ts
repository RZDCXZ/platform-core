import {
  BadRequestException,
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
import { ProjectService } from "src/project/project.service";
import { ProviderService } from "src/provider/provider.service";

import { CreateChannelDto } from "./dto/create-channel.dto";
import { ListChannelQuery } from "./dto/list-channel.dto";
import { UpdateChannelDto } from "./dto/update-channel.dto";
import { Channel, ChannelDocument } from "./entities/channel.entity";

const changeDto = (
  dto: CreateChannelDto | UpdateChannelDto | ListChannelQuery,
) => {
  const { providerIds, ...rest } = dto;
  return {
    ...changeProjectDto(rest),
    ...(providerIds && { providers: providerIds }),
  };
};

@Injectable()
export class ChannelService {
  constructor(
    @InjectModel(Channel.name)
    private readonly ChannelModel: Model<ChannelDocument>,
    private readonly projectService: ProjectService,
    private readonly providerService: ProviderService,
  ) {}

  async checkParams(dto: CreateChannelDto | UpdateChannelDto, id?: string) {
    if (dto.projectId) {
      const project = await this.projectService.get(dto.projectId);
      if (!project) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${dto.projectId} not found.`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} not found.`,
            },
          ],
        });
      }

      if (project.deleteAt) {
        throw new BadRequestException({
          code: errCodes.PROJECT_DELETED,
          message: `Project ${dto.projectId} is deleted`,
          details: [
            {
              field: "projectId",
              message: `Project ${dto.projectId} is deleted`,
            },
          ],
        });
      }
    }

    let projectId = dto.projectId;
    if (id && !projectId) {
      const channel = await this.get(id);
      projectId = channel?.project.id;
    }

    if (dto.providerIds) {
      const providers = await this.providerService.list({
        id: dto.providerIds,
        _limit: dto.providerIds.length,
      });
      const notFoundProviderIds = dto.providerIds.filter(
        (id) => !providers.find((provider) => provider.id === id),
      );
      if (notFoundProviderIds.length > 0) {
        throw new BadRequestException({
          code: errCodes.PROVIDER_NOT_FOUND,
          message: `Provider ${notFoundProviderIds} not found.`,
          details: [
            {
              field: "providerIds",
              message: `Provider ${notFoundProviderIds} not found.`,
            },
          ],
        });
      }

      for (const provider of providers) {
        if (projectId !== provider.project.id) {
          throw new BadRequestException({
            code: errCodes.PROJECT_NOT_MATCH,
            message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with channel's projectId ${projectId}`,
            details: [
              {
                field: "providerIds",
                message: `Provider(providerId: ${provider.id})'s projectId ${provider.project.id} is not match with channel's projectId ${projectId}`,
              },
            ],
          });
        }
      }
    }
  }

  async create(createDto: CreateChannelDto): Promise<ChannelDocument> {
    await this.checkParams(createDto);
    const created = new this.ChannelModel(changeDto(createDto));
    return created.save();
  }

  count(query: ListChannelQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.ChannelModel.countDocuments(filter).exec();
  }

  list(query: ListChannelQuery): Promise<ChannelDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.ChannelModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(channelId: string): Promise<ChannelDocument | null> {
    return this.ChannelModel.findById(channelId).exec();
  }

  async update(
    id: string,
    updateDto: UpdateChannelDto,
  ): Promise<ChannelDocument | null> {
    await this.checkParams(updateDto, id);
    return this.ChannelModel.findByIdAndUpdate(id, changeDto(updateDto), {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.ChannelModel.findByIdAndUpdate(id, deleteDto).exec();
  }

  async restore(channelId: string) {
    const channel = await this.ChannelModel.findById(channelId);
    if (!channel) {
      throw new NotFoundException({
        code: errCodes.CHANNEL_NOT_FOUND,
        message: `Channel ${channelId} not found.`,
        details: [
          {
            field: "channelId",
            message: `Channel ${channelId} not found.`,
          },
        ],
      });
    }
    if (!channel?.deleteBy || !channel?.deleteAt) {
      throw new PreconditionFailedException({
        code: errCodes.CHANNEL_CANNOT_RESTORE,
        message: `Channel ${channelId} is not deleted and cannot be restored.`,
        details: [
          {
            field: "channelId",
            message: `Channel ${channelId} is not in a deleted state.`,
          },
        ],
      });
    }
    return this.ChannelModel.findByIdAndUpdate(
      channelId,
      {
        $unset: { deleteBy: 1, deleteAt: 1 },
      },
      { new: true },
    ).exec();
  }
}
