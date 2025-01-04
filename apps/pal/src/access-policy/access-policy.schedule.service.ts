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
    const characterResources = await this.accessPolicyModel.find({
      resourceType: ResourceType.CHARACTER,
    });
    const characterIds = characterResources.map((r) => r.resource);
    const characters = await this.characterService.list({ id: characterIds });
    const ops = [];
    for (const character of characters) {
      const { type, tags } = character;
      const filters = [`type:${type}`].concat(tags.map((v) => `tagId:${v.id}`));
      ops.push({
        updateOne: {
          filter: { resource: character.id },
          update: { $set: { filters } },
        },
      });
    }
    ops.length && (await this.accessPolicyModel.bulkWrite(ops));
  }
}
