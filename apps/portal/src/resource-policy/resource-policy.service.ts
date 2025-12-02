import { getCharacter, listCharacters } from "@haivivi/pal-sdk-ts-fetch";
import {
  DeviceGenRecord,
  getDeviceGenRecord,
  getDeviceMfr,
  getDeviceSeller,
  getDeviceSeries,
  getProduct,
  getReseller,
  listDeviceGenRecords,
  listDeviceMfrs,
  listDeviceSellers,
  listDeviceSeries,
  listProducts,
  listReseller,
} from "@haivivi/pms-sdk-ts-fetch";
import { HttpStatus, Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import { errCodes } from "src/common";
import { buildMongooseQuery } from "src/lib/mongoose-helper";
import { PartnerService } from "src/partner";

import { CreateResourcePolicyDto } from "./dto/create-resource-policy.dto";
import { ListResourcePolicyQuery } from "./dto/list-resource-policy.dto";
import { ResourcePolicyListResult } from "./dto/resource-policy-list-result.dto";
import { UpdateResourcePolicyDto } from "./dto/update-resource-policy.dto";
import {
  ResourcePolicy,
  ResourcePolicyDocument,
  ResourcePolicyResourceType,
  ResourcePolicyResourceTypeText,
  ResourcePolicyScopeLevel,
  ResourcePolicyScopeLevelText,
} from "./entities/resource-policy.entity";

const buildFiltersQuery = (filters?: string) => {
  if (!filters) return {};
  try {
    // mongodb支持的数组查询
    return { filters: JSON.parse(filters) };
  } catch (e) {
    // {filters: 'type:IP'}之类的查询
    return { filters };
  }
};

const buildScopesQuery = (scopes?: string[]) => {
  if (!scopes) return {};
  let scopeArray = scopes;
  if (typeof scopes === "string") {
    scopeArray = [scopes as string];
  }
  const orConditions: any[] = [];
  scopeArray.forEach((v) => {
    const [scopeLevel, scope] = v.split(":");
    if (scopeLevel && scope) {
      orConditions.push({ $and: [{ scopeLevel }, { scope }] });
    } else if (scope && !scopeLevel) {
      orConditions.push({ scope });
    } else if (!scope && scopeLevel) {
      orConditions.push({ scopeLevel });
    }
  });
  return { $or: orConditions };
};
const buildResourcesQuery = (resources?: string[]) => {
  if (!resources) return {};
  const orConditions: any[] = [];
  resources.forEach((v) => {
    const [resourceType, resource] = v.split(":");
    if (resourceType && resource) {
      orConditions.push({ $and: [{ resourceType }, { resource }] });
    } else if (resource && !resourceType) {
      orConditions.push({ resource });
    } else if (!resource && resourceType) {
      orConditions.push({ resourceType });
    }
  });
  return { $or: orConditions };
};

const buildMongoQuery = (mongoQuery?: string) => {
  if (!mongoQuery) return {};
  try {
    return JSON.parse(mongoQuery);
  } catch (e) {
    return {};
  }
};

const changeListQueryDto = (query: ListResourcePolicyQuery) => {
  const { populate, filters, scopes, resources, mongoQuery, ...restQuery } =
    query;
  const {
    limit = 10,
    sort,
    offset = 0,
    filter,
  } = buildMongooseQuery(restQuery);
  const filtersCondition = buildFiltersQuery(filters);
  const scopesCondition = buildScopesQuery(scopes);
  const resourcesCondition = buildResourcesQuery(resources);
  const mongoQueryCondition = buildMongoQuery(mongoQuery);
  const conditions: any[] = [];

  // 添加基础过滤条件
  if (
    Object.keys(filter).length > 0 ||
    Object.keys(filtersCondition).length > 0
  ) {
    conditions.push({ ...filter, ...filtersCondition });
  }

  // 添加 scope 条件
  if (Object.keys(scopesCondition).length > 0) {
    conditions.push(scopesCondition);
  }

  // 添加 resource 条件
  if (Object.keys(resourcesCondition).length > 0) {
    conditions.push(resourcesCondition);
  }

  // 添加 MongoDB 原生查询条件
  if (Object.keys(mongoQueryCondition).length > 0) {
    conditions.push(mongoQueryCondition);
  }

  return {
    limit,
    sort,
    offset,
    populate,
    filter: conditions.length > 1 ? { $and: conditions } : conditions[0] || {},
  };
};

@Injectable()
export class ResourcePolicyService {
  constructor(
    @InjectModel(ResourcePolicy.name)
    private readonly resourcePolicyModel: Model<ResourcePolicyDocument>,
    private readonly partnerService: PartnerService,
  ) {}

  async checkScope(scope: string, scopeLevel: ResourcePolicyScopeLevel) {
    switch (scopeLevel) {
      case ResourcePolicyScopeLevel.PARTNER: {
        const partner = await this.partnerService.get(scope);
        if (!partner) {
          throw new NotFoundException({
            code: errCodes.PARTNER_NOT_FOUND,
            message: `Scope ${scope} not found.`,
            details: [
              {
                field: "scope",
                message: `Scope ${scope} not found.`,
              },
            ],
          });
        }
        break;
      }
    }
  }

  /**
   * 校验资源并返回资源名称和过滤条件
   * @param resourceType 资源类型
   * @param resourceId 资源id
   * @returns 资源名称，资源的过滤条件
   */
  async checkResource(
    resourceType: ResourcePolicyResourceType,
    resourceId: string,
  ): Promise<{ resourceName: string; filters?: string[] }> {
    switch (resourceType) {
      case ResourcePolicyResourceType.CHARACTER: {
        let character;
        try {
          const characterRes = await getCharacter({
            path: { characterId: resourceId },
          });
          character = characterRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.CHARACTER_NOT_FOUND,
            message: `Character ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `Character ${resourceId} not found.`,
              },
            ],
          });
        }
        const filters = [`type:${character.type}`].concat(
          character.tags?.map((v) => `tagId:${v.id}`) || [],
        );
        return {
          resourceName: character.name,
          filters,
        };
      }
      case ResourcePolicyResourceType.DEVICE_SERIES: {
        let deviceSeries;
        try {
          const deviceSeriesRes = await getDeviceSeries({
            path: { searchCriteria: resourceId },
          });
          deviceSeries = deviceSeriesRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.DEVICE_SERIES_NOT_FOUND,
            message: `DeviceSeries ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `DeviceSeries ${resourceId} not found.`,
              },
            ],
          });
        }
        const filters: string[] = [];
        if (deviceSeries.seriesName) {
          filters.push(`seriesName:${deviceSeries.seriesName}`);
        }
        if (deviceSeries.seriesNo) {
          filters.push(`seriesNo:${deviceSeries.seriesNo}`);
        }
        return {
          resourceName: deviceSeries.seriesName,
          filters,
        };
      }
      case ResourcePolicyResourceType.PRODUCT: {
        let product;
        try {
          const productRes = await getProduct({
            path: { productId: resourceId },
          });
          product = productRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.PRODUCT_NOT_FOUND,
            message: `Product ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `Product ${resourceId} not found.`,
              },
            ],
          });
        }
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

        return {
          resourceName: product.name,
          filters,
        };
      }
      case ResourcePolicyResourceType.RESELLER: {
        let reseller;
        try {
          const resellerRes = await getReseller({
            path: { resellerId: resourceId },
          });
          reseller = resellerRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.RESELLER_NOT_FOUND,
            message: `Reseller ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `Reseller ${resourceId} not found.`,
              },
            ],
          });
        }
        const filters: string[] = [];
        if (reseller.name) {
          filters.push(`name:${reseller.name}`);
        }
        return {
          resourceName: reseller.name,
          filters,
        };
      }
      case ResourcePolicyResourceType.DEVICE_SELLER: {
        let deviceSeller;
        try {
          const deviceSellerRes = await getDeviceSeller({
            path: { searchCriteria: resourceId },
          });
          deviceSeller = deviceSellerRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.DEVICE_SELLER_NOT_FOUND,
            message: `DeviceSeller ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `DeviceSeller ${resourceId} not found.`,
              },
            ],
          });
        }
        const filters: string[] = [];
        if (deviceSeller.sellerName) {
          filters.push(`sellerName:${deviceSeller.sellerName}`);
        }
        if (deviceSeller.sellerNo) {
          filters.push(`sellerNo:${deviceSeller.sellerNo}`);
        }
        return {
          resourceName: deviceSeller.sellerName,
          filters,
        };
      }
      case ResourcePolicyResourceType.DEVICE_GEN_RECORD: {
        let deviceGenRecord: DeviceGenRecord;
        try {
          const deviceGenRecordRes = await getDeviceGenRecord({
            path: { deviceGenRecordId: resourceId },
          });
          deviceGenRecord = deviceGenRecordRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.DEVICE_GEN_RECORD_NOT_FOUND,
            message: `DeviceGenRecord ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `DeviceGenRecord ${resourceId} not found.`,
              },
            ],
          });
        }
        const filters: string[] = [];
        if (deviceGenRecord.mfr?.id) {
          filters.push(`mfrId:${deviceGenRecord.mfr.id}`);
        }
        if (deviceGenRecord.series?.id) {
          filters.push(`seriesId:${deviceGenRecord.series.id}`);
        }
        if (deviceGenRecord.seller?.id) {
          filters.push(`sellerId:${deviceGenRecord.seller.id}`);
        }
        if (deviceGenRecord.sku) {
          filters.push(`sku:${deviceGenRecord.sku}`);
        }
        return {
          resourceName: deviceGenRecord.mfrWeek,
          filters,
        };
      }
      case ResourcePolicyResourceType.DEVICE_MFR: {
        let deviceMfr;
        try {
          const deviceMfrRes = await getDeviceMfr({
            path: { searchCriteria: resourceId },
          });
          deviceMfr = deviceMfrRes.data;
        } catch (error) {
          throw new NotFoundException({
            code: errCodes.DEVICE_MANUFACTURE_NOT_FOUND,
            message: `DeviceMfr ${resourceId} not found.`,
            details: [
              {
                field: "resource",
                message: `DeviceMfr ${resourceId} not found.`,
              },
            ],
          });
        }
        const filters: string[] = [];
        if (deviceMfr.mfrName) {
          filters.push(`mfrName:${deviceMfr.mfrName}`);
        }
        if (deviceMfr.mfrNo) {
          filters.push(`mfrNo:${deviceMfr.mfrNo}`);
        }
        return {
          resourceName: deviceMfr.mfrName,
          filters,
        };
      }
    }
  }

  /**
   * 获取资源信息，资源不存在时返回 null
   * @private
   */
  private async getResourceInfo(
    resourceType: ResourcePolicyResourceType,
    resourceId: string,
  ): Promise<{ resourceName: string; filters?: string[] } | null> {
    try {
      return await this.checkResource(resourceType, resourceId);
    } catch {
      return null;
    }
  }

  generateDisplayName(
    scopeLevel: ResourcePolicyScopeLevel,
    scope: string,
    resourceType: ResourcePolicyResourceType,
    resource: string,
  ) {
    const scopeLevelText = ResourcePolicyScopeLevelText[scopeLevel];
    const resourceTypeText = ResourcePolicyResourceTypeText[resourceType];
    return `${scopeLevelText} ${scope} 的 ${resourceTypeText} ${resource} 的访问策略`;
  }

  async create(createDto: CreateResourcePolicyDto) {
    const [{ resourceName, filters }] = await Promise.all([
      this.checkResource(createDto.resourceType, createDto.resource),
      this.checkScope(createDto.scope, createDto.scopeLevel),
    ]);

    // auto display name
    if (!createDto.displayName) {
      createDto.displayName = this.generateDisplayName(
        createDto.scopeLevel,
        createDto.scope,
        createDto.resourceType,
        createDto.resource,
      );
    }

    // auto title
    if (!createDto.title) {
      createDto.title = resourceName;
    }

    const createdResourcePolicy = new this.resourcePolicyModel({
      ...createDto,
      filters,
    });

    return await createdResourcePolicy.save();
  }

  count(query: ListResourcePolicyQuery): Promise<number> {
    const { filter } = changeListQueryDto(query);
    return this.resourcePolicyModel.countDocuments(filter).exec();
  }

  async list(
    query: ListResourcePolicyQuery,
  ): Promise<ResourcePolicyListResult[]> {
    const { limit, sort, offset, filter, populate } = changeListQueryDto(query);
    const result = await this.resourcePolicyModel
      .find(filter)
      .sort(sort)
      .skip(offset)
      .limit(limit)
      .exec();

    if (Boolean(populate)) {
      const characterIds: string[] = [];
      const deviceSeriesIds: string[] = [];
      const productIds: string[] = [];
      const resellerIds: string[] = [];
      const deviceSellerIds: string[] = [];
      const deviceMfrIds: string[] = [];
      const deviceGenRecordIds: string[] = [];

      result.forEach((v) => {
        if (v.resourceType === ResourcePolicyResourceType.CHARACTER) {
          characterIds.push(v.resource);
        } else if (
          v.resourceType === ResourcePolicyResourceType.DEVICE_SERIES
        ) {
          deviceSeriesIds.push(v.resource);
        } else if (v.resourceType === ResourcePolicyResourceType.PRODUCT) {
          productIds.push(v.resource);
        } else if (v.resourceType === ResourcePolicyResourceType.RESELLER) {
          resellerIds.push(v.resource);
        } else if (
          v.resourceType === ResourcePolicyResourceType.DEVICE_SELLER
        ) {
          deviceSellerIds.push(v.resource);
        } else if (v.resourceType === ResourcePolicyResourceType.DEVICE_MFR) {
          deviceMfrIds.push(v.resource);
        } else if (
          v.resourceType === ResourcePolicyResourceType.DEVICE_GEN_RECORD
        ) {
          deviceGenRecordIds.push(v.resource);
        }
      });

      const [
        characters,
        deviceSeries,
        products,
        resellers,
        deviceSellers,
        deviceMfrs,
        deviceGenRecords,
      ] = await Promise.all([
        characterIds.length > 0
          ? listCharacters({
              query: {
                id: characterIds,
                _limit: characterIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
        deviceSeriesIds.length > 0
          ? listDeviceSeries({
              query: {
                id: deviceSeriesIds,
                _limit: deviceSeriesIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
        productIds.length > 0
          ? listProducts({
              query: {
                id: productIds,
                _limit: productIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
        resellerIds.length > 0
          ? listReseller({
              query: {
                id: resellerIds,
                _limit: resellerIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
        deviceSellerIds.length > 0
          ? listDeviceSellers({
              query: {
                id: deviceSellerIds,
                _limit: deviceSellerIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
        deviceMfrIds.length > 0
          ? listDeviceMfrs({
              query: {
                id: deviceMfrIds,
                _limit: deviceMfrIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
        deviceGenRecordIds.length > 0
          ? listDeviceGenRecords({
              query: {
                id: deviceGenRecordIds,
                _limit: deviceGenRecordIds.length,
              },
            }).then((response) =>
              response.response.status === HttpStatus.OK ? response.data : [],
            )
          : [],
      ]);

      return result.map<ResourcePolicyListResult>((v) => {
        const res: ResourcePolicyListResult = v.toObject();
        if (v.resourceType === ResourcePolicyResourceType.CHARACTER) {
          res.character = characters.find(
            (character) => character.id === v.resource,
          );
        } else if (
          v.resourceType === ResourcePolicyResourceType.DEVICE_SERIES
        ) {
          res.deviceSeries = deviceSeries.find(
            (series) => series.id === v.resource,
          );
        } else if (v.resourceType === ResourcePolicyResourceType.PRODUCT) {
          res.product = products.find((product) => product.id === v.resource);
        } else if (v.resourceType === ResourcePolicyResourceType.RESELLER) {
          res.reseller = resellers.find(
            (reseller) => reseller.id === v.resource,
          );
        } else if (
          v.resourceType === ResourcePolicyResourceType.DEVICE_SELLER
        ) {
          res.deviceSeller = deviceSellers.find(
            (deviceSeller) => deviceSeller.id === v.resource,
          );
        } else if (v.resourceType === ResourcePolicyResourceType.DEVICE_MFR) {
          res.deviceMfr = deviceMfrs.find(
            (deviceMfr) => deviceMfr.id === v.resource,
          );
        } else if (
          v.resourceType === ResourcePolicyResourceType.DEVICE_GEN_RECORD
        ) {
          res.deviceGenRecord = deviceGenRecords.find(
            (deviceGenRecord) => deviceGenRecord.id === v.resource,
          );
        }
        return res;
      });
    }

    return result;
  }

  get(id: string): Promise<ResourcePolicyDocument | null> {
    return this.resourcePolicyModel.findById(id).exec();
  }

  async update(
    id: string,
    updateDto: UpdateResourcePolicyDto,
  ): Promise<ResourcePolicyDocument | null> {
    const resourcePolicy = await this.resourcePolicyModel.findById(id).exec();

    if (!resourcePolicy) {
      throw new NotFoundException({
        code: errCodes.RESOURCE_POLICY_NOT_FOUND,
        message: `ResourcePolicy ${id} not found.`,
        details: [
          {
            field: "resourcePolicyId",
            message: `ResourcePolicy ${id} not found.`,
          },
        ],
      });
    }

    const resourceType = updateDto.resourceType || resourcePolicy.resourceType;
    const resource = updateDto.resource || resourcePolicy.resource;
    const scope = updateDto.scope || resourcePolicy.scope;
    const scopeLevel = updateDto.scopeLevel || resourcePolicy.scopeLevel;
    const [{ resourceName, filters }] = await Promise.all([
      this.checkResource(resourceType, resource),
      this.checkScope(scope, scopeLevel),
    ]);

    // displayName 为空的时候自动生成
    if (updateDto.displayName === "") {
      const scopeLevel = updateDto.scopeLevel || resourcePolicy.scopeLevel;
      const scope = updateDto.scope || resourcePolicy.scope;
      const resourceType =
        updateDto.resourceType || resourcePolicy.resourceType;
      const resource = updateDto.resource || resourcePolicy.resource;

      updateDto.displayName = this.generateDisplayName(
        scopeLevel,
        scope,
        resourceType,
        resource,
      );
    }

    // title 为空的时候自动生成
    if (updateDto.title === "") {
      updateDto.title = resourceName;
    }

    return this.resourcePolicyModel
      .findByIdAndUpdate(
        id,
        {
          ...updateDto,
          filters,
        },
        { new: true },
      )
      .exec();
  }

  delete(id: string) {
    return this.resourcePolicyModel.findByIdAndDelete(id).exec();
  }

  async sync(id: string) {
    const resourcePolicy = await this.resourcePolicyModel.findById(id).exec();

    if (!resourcePolicy) {
      throw new NotFoundException({
        code: errCodes.RESOURCE_POLICY_NOT_FOUND,
        message: `ResourcePolicy ${id} not found.`,
        details: [
          {
            field: "resourcePolicyId",
            message: `ResourcePolicy ${id} not found.`,
          },
        ],
      });
    }

    const { resource, resourceType } = resourcePolicy;
    const resourceInfo = await this.getResourceInfo(resourceType, resource);

    // 如果资源不存在，删除资源策略
    if (!resourceInfo) {
      await this.resourcePolicyModel.findByIdAndDelete(id).exec();
      return null;
    }

    // 如果资源存在，更新资源策略
    const { resourceName, filters } = resourceInfo;
    return this.resourcePolicyModel
      .findByIdAndUpdate(
        id,
        {
          $set: {
            filters,
            title: resourceName,
          },
        },
        { new: true },
      )
      .exec();
  }
}
