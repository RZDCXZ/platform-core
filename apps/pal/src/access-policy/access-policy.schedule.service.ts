import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Queue } from 'bull';
import { Model } from 'mongoose';

import { CharacterService } from 'src/character';

import {
  AccessPolicy,
  AccessPolicyDocument,
  ResourceType,
} from './entities/access-policy.entity';

@Injectable()
export class AccessPolicyScheduleService {
  constructor(
    @InjectQueue('access-policy-sync-processor')
    private readonly accessPolicySyncActionsQueue: Queue,
    @InjectModel(AccessPolicy.name)
    private readonly accessPolicyModel: Model<AccessPolicyDocument>,
    private readonly characterService: CharacterService,
  ) {}

  // 定时同步filter数据
  // 定时任务，在 bin/cron-hourly.js 中调用
  async pushSyncTask() {
    await this.accessPolicySyncActionsQueue.add('access-policy-sync-action');
  }

  async syncFilterData() {
    const batchSize = 1000;
    const cursor = this.accessPolicyModel
      .find({ resourceType: ResourceType.CHARACTER })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateFilterData(batch);
    }
  }

  async batchUpdateFilterData(characterIds: string[]) {
    const characters = await this.characterService.list({ id: characterIds });
    const ops = [];
    for (const character of characters) {
      const { type, tags, name } = character;
      const filters = [`type:${type}`].concat(tags.map((v) => `tagId:${v.id}`));
      ops.push({
        updateOne: {
          filter: {
            resource: character.id,
            resourceType: ResourceType.CHARACTER,
          },
          update: { $set: { filters, title: name } },
        },
      });
    }
    ops.length && (await this.accessPolicyModel.bulkWrite(ops));
  }
}
