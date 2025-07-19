import { listCharacters } from "@haivivi/pal-sdk-ts-fetch";
import {
  listDeviceSeries,
  listProducts,
  listReseller,
} from "@haivivi/pms-sdk-ts-fetch";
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

    // 同步DEVICE_SERIES类型的ResourcePolicy
    await this.syncDeviceSeriesPolicies();

    // 同步RESELLER类型的ResourcePolicy
    await this.syncResellerPolicies();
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

  async syncDeviceSeriesPolicies() {
    const batchSize = 1000;
    const cursor = this.resourcePolicyModel
      .find({ resourceType: ResourcePolicyResourceType.DEVICE_SERIES })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchDeviceSeriesFilterData(batch);
        batch = [];
      }
    }

    if (batch.length > 0) {
      await this.batchDeviceSeriesFilterData(batch);
    }
  }
  async syncResellerPolicies() {
    const batchSize = 1000;
    const cursor = this.resourcePolicyModel
      .find({ resourceType: ResourcePolicyResourceType.RESELLER })
      .cursor({ batchSize });

    let batch: string[] = [];
    for await (const { resource } of cursor) {
      batch.push(resource);
      if (batch.length >= batchSize) {
        await this.batchResellerFilterData(batch);
        batch = [];
      }
    }
    if (batch.length > 0) {
      await this.batchResellerFilterData(batch);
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
    const foundCharacterIds = characters.map((c) => c.id);
    const notFoundCharacterIds = characterIds.filter(
      (id) => !foundCharacterIds.includes(id),
    );

    const ops: any[] = [];

    // 更新找到的资源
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

    // 删除找不到的资源策略
    for (const characterId of notFoundCharacterIds) {
      ops.push({
        deleteOne: {
          filter: {
            resource: characterId,
            resourceType: ResourcePolicyResourceType.CHARACTER,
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
    const foundProductIds = products.map((p) => p.id);
    const notFoundProductIds = productIds.filter(
      (id) => !foundProductIds.includes(id),
    );

    const ops: any[] = [];

    // 更新找到的资源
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

    // 删除找不到的资源策略
    for (const productId of notFoundProductIds) {
      ops.push({
        deleteOne: {
          filter: {
            resource: productId,
            resourceType: ResourcePolicyResourceType.PRODUCT,
          },
        },
      });
    }

    ops.length && (await this.resourcePolicyModel.bulkWrite(ops));
  }

  async batchDeviceSeriesFilterData(deviceSeriesIds: string[]) {
    const deviceSeriesResponse = await listDeviceSeries({
      query: {
        id: deviceSeriesIds,
        _limit: deviceSeriesIds.length,
      },
    });

    if (deviceSeriesResponse.response.status !== HttpStatus.OK) {
      return;
    }

    const deviceSeriesdata = deviceSeriesResponse.data;
    const foundDeviceSeriesIds = deviceSeriesdata.map((ds) => ds.id);
    const notFoundDeviceSeriesIds = deviceSeriesIds.filter(
      (id) => !foundDeviceSeriesIds.includes(id),
    );

    const ops: any[] = [];

    // 更新找到的资源
    for (const deviceSeries of deviceSeriesdata) {
      // 生成设备的的过滤条件
      const filters: string[] = [];
      if (deviceSeries.seriesName) {
        filters.push(`seriesName:${deviceSeries.seriesName}`);
      }
      if (deviceSeries.seriesNo) {
        filters.push(`seriesNo:${deviceSeries.seriesNo}`);
      }

      ops.push({
        updateOne: {
          filter: {
            resource: deviceSeries.id,
            resourceType: ResourcePolicyResourceType.DEVICE_SERIES,
          },
          update: {
            $set: {
              filters,
              title: deviceSeries.seriesName,
            },
          },
        },
      });
    }

    // 删除找不到的资源策略
    for (const deviceSeriesId of notFoundDeviceSeriesIds) {
      ops.push({
        deleteOne: {
          filter: {
            resource: deviceSeriesId,
            resourceType: ResourcePolicyResourceType.DEVICE_SERIES,
          },
        },
      });
    }

    ops.length && (await this.resourcePolicyModel.bulkWrite(ops));
  }
  async batchResellerFilterData(resellerIds: string[]) {
    const resellerResponse = await listReseller({
      query: {
        id: resellerIds,
        _limit: resellerIds.length,
      },
    });
    if (resellerResponse.response.status !== HttpStatus.OK) {
      return;
    }
    const resellerdata = resellerResponse.data;
    const foundResellerIds = resellerdata.map((r) => r.id);
    const notFoundResellerIds = resellerIds.filter(
      (id) => !foundResellerIds.includes(id),
    );

    const ops: any[] = [];

    // 更新找到的资源
    for (const resellers of resellerdata) {
      // 生成经销商的的过滤条件
      const filters: string[] = [];
      if (resellers.name) {
        filters.push(`name:${resellers.name}`);
      }
      ops.push({
        updateOne: {
          filter: {
            resource: resellers.id,
            resourceType: ResourcePolicyResourceType.RESELLER,
          },
          update: {
            $set: {
              filters,
              title: resellers.name,
            },
          },
        },
      });
    }

    // 删除找不到的资源策略
    for (const resellerId of notFoundResellerIds) {
      ops.push({
        deleteOne: {
          filter: {
            resource: resellerId,
            resourceType: ResourcePolicyResourceType.RESELLER,
          },
        },
      });
    }

    ops.length && (await this.resourcePolicyModel.bulkWrite(ops));
  }
}
