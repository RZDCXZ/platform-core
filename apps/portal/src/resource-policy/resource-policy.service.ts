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
import { RESOURCE_HANDLERS, SCOPE_HANDLERS } from "./resource-policy-handlers";

/**
 * 构建 JSON 查询对象
 * @param input 待解析的 JSON 字符串
 * @param wrapKey 可选的包装键名，如果指定则将解析结果包装在该键下
 * @returns 解析后的查询对象，解析失败时根据 wrapKey 返回原始字符串或空对象
 */
const buildJsonQuery = (input?: string, wrapKey?: string) => {
  if (!input) return {};
  try {
    const parsed = JSON.parse(input);
    return wrapKey ? { [wrapKey]: parsed } : parsed;
  } catch (e) {
    // 解析失败时，如果指定了包装键，则直接使用原始字符串
    return wrapKey ? { [wrapKey]: input } : {};
  }
};

/**
 * 构建键值对查询条件
 * @param keyField 键字段名
 * @param valueField 值字段名
 * @param items 查询项数组，格式为 ["key:value", "key2:value2"] 或支持单独的 key 或 value
 * @returns MongoDB 查询对象，使用 $or 和 $and 组合条件
 * @example
 * buildKeyValueQuery("scopeLevel", "scope", ["PARTNER:123", "PARTNER"])
 * // 返回: { $or: [{ $and: [{ scopeLevel: "PARTNER" }, { scope: "123" }] }, { scopeLevel: "PARTNER" }] }
 */
const buildKeyValueQuery = (
  keyField: string,
  valueField: string,
  items?: string[],
) => {
  if (!items) return {};
  let itemArray = items;
  if (typeof items === "string") {
    itemArray = [items as string];
  }
  const orConditions: any[] = [];
  itemArray.forEach((v) => {
    const [key, value] = v.split(":");
    if (key && value) {
      orConditions.push({
        $and: [{ [keyField]: key }, { [valueField]: value }],
      });
    } else if (value && !key) {
      orConditions.push({ [valueField]: value });
    } else if (!value && key) {
      orConditions.push({ [keyField]: key });
    }
  });
  return { $or: orConditions };
};

/**
 * 转换列表查询参数为 MongoDB 查询条件
 * @param query 列表查询参数
 * @returns 包含分页、排序、过滤条件的查询对象
 */
const changeListQueryDto = (query: ListResourcePolicyQuery) => {
  const { populate, filters, scopes, resources, mongoQuery, ...restQuery } =
    query;
  const {
    limit = 10,
    sort,
    offset = 0,
    filter,
  } = buildMongooseQuery(restQuery);
  const filtersCondition = buildJsonQuery(filters, "filters");
  const scopesCondition = buildKeyValueQuery("scopeLevel", "scope", scopes);
  const resourcesCondition = buildKeyValueQuery(
    "resourceType",
    "resource",
    resources,
  );
  const mongoQueryCondition = buildJsonQuery(mongoQuery);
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

  /**
   * 检查 scope 是否存在
   * @param scope scope 标识符
   * @param scopeLevel scope 级别
   * @throws NotFoundException 当 scope 不存在时抛出
   */
  async checkScope(scope: string, scopeLevel: ResourcePolicyScopeLevel) {
    const handler = SCOPE_HANDLERS[scopeLevel];
    if (!handler) {
      throw new Error(`Unsupported scope level: ${scopeLevel}`);
    }

    try {
      const result = await handler.getScope(scope, this.partnerService);
      if (!result) {
        throw new Error(); // 将由外层统一处理
      }
    } catch (error) {
      throw new NotFoundException({
        code: handler.errorCode,
        message: `${handler.errorMessage} ${scope} not found.`,
        details: [
          {
            field: "scope",
            message: `${handler.errorMessage} ${scope} not found.`,
          },
        ],
      });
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
    const handler = RESOURCE_HANDLERS[resourceType];
    if (!handler) {
      throw new Error(`Unsupported resource type: ${resourceType}`);
    }

    try {
      const resource = await handler.getResource(resourceId);
      const filters = handler.filterBuilder(resource);
      return {
        resourceName: resource[handler.nameField],
        filters,
      };
    } catch (error) {
      throw new NotFoundException({
        code: handler.errorCode,
        message: `${handler.errorMessage} ${resourceId} not found.`,
        details: [
          {
            field: "resource",
            message: `${handler.errorMessage} ${resourceId} not found.`,
          },
        ],
      });
    }
  }

  /**
   * 生成资源策略的显示名称
   * @param scopeLevel scope 级别
   * @param scope scope 标识符
   * @param resourceType 资源类型
   * @param resource 资源标识符
   * @returns 格式化的显示名称，如："合作伙伴 123 的 角色 abc 的访问策略"
   */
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

  /**
   * 创建资源策略
   * @param createDto 创建资源策略的数据传输对象
   * @returns 创建的资源策略文档
   * @throws NotFoundException 当资源或 scope 不存在时抛出
   */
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

  /**
   * 批量获取资源数据
   */
  private async batchGetResources(
    resourceType: ResourcePolicyResourceType,
    resourceIds: string[],
  ) {
    if (resourceIds.length === 0) return [];

    const handler = RESOURCE_HANDLERS[resourceType];
    if (!handler) return [];

    try {
      const response = await handler.listResource(resourceIds);
      return response.response.status === HttpStatus.OK ? response.data : [];
    } catch {
      return [];
    }
  }

  /**
   * 收集和分类资源 ID
   */
  private collectResourceIds(policies: ResourcePolicyDocument[]) {
    const resourceIdsByType = new Map<ResourcePolicyResourceType, string[]>();

    policies.forEach((policy) => {
      const { resourceType, resource } = policy;
      if (!resourceIdsByType.has(resourceType)) {
        resourceIdsByType.set(resourceType, []);
      }
      resourceIdsByType.get(resourceType)!.push(resource);
    });

    return resourceIdsByType;
  }

  /**
   * 设置资源数据到结果中
   * @param result 结果对象
   * @param resourceType 资源类型
   * @param resource 资源标识符
   * @param resourceData 资源数据数组
   */
  private setResourceData(
    result: ResourcePolicyListResult,
    resourceType: ResourcePolicyResourceType,
    resource: string,
    resourceData: any[],
  ) {
    const resourceItem = resourceData.find((item) => item.id === resource);
    if (!resourceItem) return;

    const handler = RESOURCE_HANDLERS[resourceType];
    if (handler) {
      (result as any)[handler.resultField] = resourceItem;
    }
  }

  count(query: ListResourcePolicyQuery): Promise<number> {
    const { filter } = changeListQueryDto(query);
    return this.resourcePolicyModel.countDocuments(filter).exec();
  }

  /**
   * 获取资源策略列表
   * @param query 列表查询参数
   * @returns 资源策略列表，当 populate=true 时包含关联的资源数据
   */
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

    if (!Boolean(populate)) {
      return result;
    }

    // 收集各种资源类型的 ID
    const resourceIdsByType = this.collectResourceIds(result);

    // 并发获取所有资源数据
    const resourceDataPromises = Array.from(resourceIdsByType.entries()).map(
      ([resourceType, ids]) =>
        this.batchGetResources(resourceType, ids).then((data) => ({
          resourceType,
          data,
        })),
    );

    const resourceDataResults = await Promise.all(resourceDataPromises);

    // 构建资源数据映射
    const resourceDataMap = new Map<ResourcePolicyResourceType, any[]>();
    resourceDataResults.forEach(({ resourceType, data }) => {
      resourceDataMap.set(resourceType, data);
    });

    // 填充资源数据
    return result.map<ResourcePolicyListResult>((policy) => {
      const res: ResourcePolicyListResult = policy.toObject();
      const resourceData = resourceDataMap.get(policy.resourceType) || [];
      this.setResourceData(
        res,
        policy.resourceType,
        policy.resource,
        resourceData,
      );
      return res;
    });
  }

  get(id: string): Promise<ResourcePolicyDocument | null> {
    return this.resourcePolicyModel.findById(id).exec();
  }

  /**
   * 更新资源策略
   * @param id 资源策略 ID
   * @param updateDto 更新数据传输对象
   * @returns 更新后的资源策略文档
   * @throws NotFoundException 当资源策略、资源或 scope 不存在时抛出
   */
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

  /**
   * 同步资源策略，更新资源信息或删除失效策略
   * @param id 资源策略 ID
   * @returns 更新后的资源策略文档，如果资源不存在则返回 null
   * @throws NotFoundException 当资源策略不存在时抛出
   */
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

    // 尝试获取资源信息，如果资源不存在则删除资源策略
    let resourceInfo;
    try {
      resourceInfo = await this.checkResource(resourceType, resource);
    } catch {
      // 如果资源不存在，删除资源策略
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
