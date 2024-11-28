import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { buildMongooseQuery } from 'src/lib/mongoose-helper';
import { UserService } from 'src/user';
import { PalUser } from 'src/user/entities/user.entity';

import { CreateManyInboxMessageDto } from './dto/create-many-inbox-message.dto';
import { ListInboxMessageQuery } from './dto/list-inbox-message.dto';
import {
  InboxMessage,
  InboxMessageDocument,
  InboxMessageStatus,
} from './entities/inbox-message.entity';

@Injectable()
export class InboxMessageService {
  constructor(
    @InjectModel(InboxMessage.name)
    private readonly InboxMessageModel: Model<InboxMessageDocument>,
    private readonly userService: UserService,
  ) {}

  async createMany(payload: CreateManyInboxMessageDto) {
    // 使用 Promise.all 等待所有异步操作完成
    const messages = await Promise.all(
      payload.map(async (item) => {
        let user: PalUser;
        try {
          user = await this.userService.get(item.uid);
        } catch (error) {
          console.error(
            'Error retrieving user scope during inbox message creation:',
            error,
          );
        }
        return {
          ...item,
          status: InboxMessageStatus.UNREAD,
          userScope: user?.scope,
        };
      }),
    );

    // 插入数据库
    return this.InboxMessageModel.insertMany(messages);
  }

  count(query: ListInboxMessageQuery): Promise<number> {
    const { filter } = buildMongooseQuery(query);
    return this.InboxMessageModel.countDocuments(filter).exec();
  }

  list(query: ListInboxMessageQuery): Promise<InboxMessageDocument[]> {
    const { limit = 10, sort, offset = 0, filter } = buildMongooseQuery(query);
    return this.InboxMessageModel.find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();
  }

  get(id: string): Promise<InboxMessageDocument> {
    return this.InboxMessageModel.findById(id).exec();
  }

  read(id: string): Promise<InboxMessageDocument> {
    return this.InboxMessageModel.findByIdAndUpdate(
      id,
      {
        status: InboxMessageStatus.READ,
      },
      { new: true },
    ).exec();
  }
}
