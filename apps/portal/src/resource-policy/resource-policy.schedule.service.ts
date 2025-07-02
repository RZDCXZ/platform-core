import { listCharacters } from "@haivivi/pal-sdk-ts-fetch";
import { listProducts } from "@haivivi/pms-sdk-ts-fetch";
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
    // 同步CHARACTER类型的ResourcePolicy
    await this.syncCharacterResourcePolicies();

    // 同步PRODUCT类型的ResourcePolicy
    await this.syncProductResourcePolicies();
  }

  async syncCharacterResourcePolicies() {
    const batchSize = 1000;
    const cursor = this.resourcePolicyModel
      .find({ resourceType: ResourcePolicyResourceType.CHARACTER })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateCharacterFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateCharacterFilterData(batch);
    }
  }

  async syncProductResourcePolicies() {
    const batchSize = 1000;
    const cursor = this.resourcePolicyModel
      .find({ resourceType: ResourcePolicyResourceType.PRODUCT })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchUpdateProductFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchUpdateProductFilterData(batch);
    }
  }

  async batchUpdateCharacterFilterData(characterIds: string[]) {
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

  async batchUpdateProductFilterData(productIds: string[]) {
    const productsResponse = await listProducts({
      query: {
        id: productIds,
        _limit: productIds.length,
      },
    });

    if (productsResponse.response.status !== HttpStatus.OK) {
      return;
    }

    const products = productsResponse.data;
    const ops: any[] = [];
    for (const product of products) {
      // 生成产品的过滤条件
      const filters: string[] = [];
      if (product.name) {
        filters.push(`name:${product.name}`);
      }
      if (product.model) {
        filters.push(`model:${product.model}`);
      }
      if (product.sku) {
        filters.push(`sku:${product.sku}`);
      }
      if (product.barcode) {
        filters.push(`barcode:${product.barcode}`);
      }

      ops.push({
        updateOne: {
          filter: {
            resource: product.id,
            resourceType: ResourcePolicyResourceType.PRODUCT,
          },
          update: {
            $set: {
              filters,
              title: product.name,
            },
          },
        },
      });
    }
    ops.length && (await this.resourcePolicyModel.bulkWrite(ops));
  }
}
