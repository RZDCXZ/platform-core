import { listCharacters } from "@haivivi/pal-sdk-ts-fetch";
import { HttpStatus, Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  ResourcePolicy,
  ResourcePolicyDocument,
  ResourcePolicyResourceType,
} from "./entities/resource-policy.entity";

@Injectable()
export class ResourcePolicyScheduleService {
  constructor(
    @InjectModel(ResourcePolicy.name)
    private readonly resourcePolicyModel: Model<ResourcePolicyDocument>,
  ) {}

  async syncResourcePolicyData() {
    const batchSize = 1000;
    const cursor = this.resourcePolicyModel
      .find({ resourceType: ResourcePolicyResourceType.CHARACTER })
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
    const charactersResponse = await listCharacters({
      query: {
        id: characterIds,
        _limit: characterIds.length,
      },
    });

    if (charactersResponse.response.status !== HttpStatus.OK) {
      return;
    }

    const characters = charactersResponse.data;
    const ops: any[] = [];
    for (const character of characters) {
      const { type, tags, name } = character;
      const filters = [`type:${type}`].concat(
        tags?.map((v) => `tagId:${v.id}`) || [],
      );
      ops.push({
        updateOne: {
          filter: {
            resource: character.id,
            resourceType: ResourcePolicyResourceType.CHARACTER,
          },
          update: {
            $set: {
              filters,
              title: name,
            },
          },
        },
      });
    }
    ops.length && (await this.resourcePolicyModel.bulkWrite(ops));
  }
}
