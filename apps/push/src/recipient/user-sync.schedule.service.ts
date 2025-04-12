import { listUsers } from '@haivivi/auth-sdk-ts-fetch';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { AnyBulkWriteOperation, Model } from 'mongoose';

import { Recipient, RecipientDocument } from './entities/recipient.entity';

@Injectable()
export class UserSyncScheduleService {
  constructor(
    @InjectModel(Recipient.name)
    private readonly recipientModel: Model<RecipientDocument>,
  ) {}

  async syncUserData() {
    const batchSize = 1000;
    const cursor = this.recipientModel.find({}).cursor({ batchSize });

    let batch: string[] = [];
    for await (const { userId } of cursor) {
      batch.push(userId);
      if (batch.length >= batchSize) {
        await this.batchUpdateRecipients(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateRecipients(batch);
    }
  }

  async batchUpdateRecipients(userIds: string[]) {
    const users = await listUsers({ query: { id: userIds } });

    const ops: AnyBulkWriteOperation[] = [];
    for (const user of users.data) {
      const { email, phone, language } = user;
      ops.push({
        updateOne: {
          filter: {
            userId: user.id,
          },
          update: {
            $set: {
              email,
              phone,
              language: language ? [language] : [],
            },
          },
        },
      });
    }
    ops.length && (await this.recipientModel.bulkWrite(ops));
  }
}
