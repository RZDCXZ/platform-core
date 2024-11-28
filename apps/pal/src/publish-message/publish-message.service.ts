import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreatePublishMessageDto } from './dto/create-publish-message.dto';
import { ListPublishMessageQuery } from './dto/list-publish-message.dto';
import {
  PublishMessage,
  PublishMessageDocument,
  PublishMessageStatus,
} from './entities/publish-message.entity';

@Injectable()
export class PublishMessageService {
  constructor(
    @InjectModel(PublishMessage.name)
    private readonly PublishMessageModel: Model<PublishMessageDocument>,
    private readonly userService: UserService,
  ) {}

  async create(createDto: CreatePublishMessageDto, uid: string) {
    let user: PalUser;
    try {
      user = await this.userService.get(uid);
    } catch (error) {
      console.error(
        'Error retrieving user scope during publish message creation:',
        error,
      );
    }
    const createdPublishMessage = new this.PublishMessageModel({
      ...createDto,
      uid,
      status: PublishMessageStatus.CREATED,
      userScope: user?.scope,
    });
    const publishMessage = await createdPublishMessage.save();
    return publishMessage;
  }

  count(query: ListPublishMessageQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.PublishMessageModel.countDocuments(filter).exec();
  }

  list(query: ListPublishMessageQuery): Promise<PublishMessageDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.PublishMessageModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<PublishMessageDocument> {
    return this.PublishMessageModel.findById(id).exec();
  }

  updateStatus(
    id: string,
    status: PublishMessageStatus,
  ): Promise<PublishMessageDocument> {
    return this.PublishMessageModel.findByIdAndUpdate(
      id,
      {
        status,
      },
      { new: true },
    ).exec();
  }
}
