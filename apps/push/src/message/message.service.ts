import { listUsers } from '@haivivi/auth-sdk-ts-fetch';
import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { errCodes } from 'src/common';
import { BaseDeleteDto } from 'src/common/base-delete.dto';
import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { ProjectService } from 'src/project/project.service';

import { CreateMessageDto } from './dto/create-message.dto';
import { ListMessageQuery } from './dto/list-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import { Message, MessageDocument } from './entities/message.entity';

const changeDto = (dto: ListMessageQuery) => {
  const { withDeleted, ...rest } = dto;
  return {
    ...rest,
    ...(!withDeleted && { deleteAt: { $exists: false } }),
  };
};

@Injectable()
export class MessageService {
  constructor(
    @InjectModel(Message.name)
    private readonly MessageModel: Model<MessageDocument>,
    private readonly projectService: ProjectService,
  ) {}

  async checkParams(dto: CreateMessageDto | UpdateMessageDto) {
    if (dto.projectId) {
      const project = await this.projectService.get(dto.projectId);
      if (!project) {
        throw new BadRequestException({
          code: errCodes.PROJECT_NOT_FOUND,
          message: `Project ${dto.projectId} not found.`,
          details: [
            {
              field: 'projectId',
              message: `Project ${dto.projectId} not found.`,
            },
          ],
        });
      }
    }
    if (dto.recipients?.userIds) {
      const users = await listUsers({ query: { id: dto.recipients.userIds } });
      const notFountUsers = dto.recipients?.userIds.filter(
        (id) => !users.data.find((user) => user.id === id),
      );
      if (notFountUsers.length > 0) {
        throw new BadRequestException({
          code: errCodes.USER_NOT_FOUND,
          message: `User ${notFountUsers.join(',')} not found.`,
          details: [
            {
              field: 'recipients.userIds',
              message: `User ${notFountUsers.join(',')} not found.`,
            },
          ],
        });
      }
    }
  }

  async create(createDto: CreateMessageDto): Promise<MessageDocument> {
    await this.checkParams(createDto);
    const created = new this.MessageModel(createDto);
    return created.save();
  }

  count(query: ListMessageQuery): Promise<number> {
    const { filter } = buildMongooseQuery(changeDto(query));
    return this.MessageModel.countDocuments(filter).exec();
  }

  list(query: ListMessageQuery): Promise<MessageDocument[]> {
    const {
      limit = 10,
      sort,
      offset = 0,
      filter,
    } = buildMongooseQuery(changeDto(query));
    return this.MessageModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(messageId: string): Promise<MessageDocument | null> {
    return this.MessageModel.findById(messageId).exec();
  }

  async update(
    id: string,
    updateDto: UpdateMessageDto,
  ): Promise<MessageDocument | null> {
    await this.checkParams(updateDto);
    return this.MessageModel.findByIdAndUpdate(id, updateDto, {
      new: true,
    }).exec();
  }

  delete(id: string, deleteDto: BaseDeleteDto) {
    return this.MessageModel.findByIdAndUpdate(id, deleteDto).exec();
  }
}
