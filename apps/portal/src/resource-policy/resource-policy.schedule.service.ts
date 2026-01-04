import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";

import {
  ResourcePolicy,
  ResourcePolicyDocument,
  ResourcePolicyResourceType,
} from "./entities/resource-policy.entity";
import { RESOURCE_HANDLERS } from "./resource-policy-handlers";

@Injectable()
export class ResourcePolicyScheduleService {
  constructor(
    @InjectModel(ResourcePolicy.name)
    private readonly resourcePolicyModel: Model<ResourcePolicyDocument>,
  ) {}

  /**
   * 同步所有资源策略数据
   */
  async syncResourcePolicyData() {
    const resourceTypes = Object.values(ResourcePolicyResourceType);
    const syncPromises = resourceTypes.map((resourceType) =>
      this.syncResourcePolicies(resourceType),
    );
    await Promise.all(syncPromises);
  }

  /**
   * 同步指定类型的资源策略
   * @param resourceType 资源类型
   */
  private async syncResourcePolicies(resourceType: ResourcePolicyResourceType) {
    const cursor = this.resourcePolicyModel
      .find({
        resourceType,
        $or: [
          { resourceData: { $exists: false } },
          { filters: { $exists: false } },
        ],
      })
      .select("_id resource")
      .cursor({ batchSize: 1000 }); // 显式设置游标批次大小

    const updates: any[] = [];
    const deleteIds: string[] = [];

    // 流式处理策略，分批收集资源ID
    let resourceIds: string[] = [];
    let policies: Array<{ _id: any; resource: string }> = [];

    for await (const policy of cursor) {
      policies.push({ _id: policy._id, resource: policy.resource });
      resourceIds.push(policy.resource);

      // 当达到批次大小时，处理这一批
      if (policies.length >= 1000) {
        await this.processBatch(resourceType, policies, updates, deleteIds);
        // 清空当前批次
        policies = [];
        resourceIds = [];
      }
    }

    // 处理剩余的最后一批
    if (policies.length > 0) {
      await this.processBatch(resourceType, policies, updates, deleteIds);
    }

    // 批量更新剩余数据
    if (updates.length > 0) {
      await this.batchUpdateFilterData(updates);
    }

    // 批量删除无效策略
    if (deleteIds.length > 0) {
      await this.batchDeleteInvalidPolicies(deleteIds);
    }
  }

  /**
   * 处理一批策略
   * @param resourceType 资源类型
   * @param policies 策略批次
   * @param updates 更新操作数组
   * @param deleteIds 删除ID数组
   */
  private async processBatch(
    resourceType: ResourcePolicyResourceType,
    policies: Array<{ _id: any; resource: string }>,
    updates: any[],
    deleteIds: string[],
  ) {
    try {
      const handler = RESOURCE_HANDLERS[resourceType];
      const resourceIds = policies.map((policy) => policy.resource);

      // 批量获取资源数据
      const response = await handler.listResource(resourceIds);

      // 检查响应状态
      if (response.response && response.response.status !== 200) {
        console.error(
          `Failed to get ${resourceType} resources:`,
          response.response.status,
        );
        return;
      }

      // 创建资源ID到资源数据的映射
      const resourceMap = new Map();
      if (response.data && Array.isArray(response.data)) {
        response.data.forEach((resource: any) => {
          if (resource && resource.id) {
            resourceMap.set(resource.id, resource);
          }
        });
      }

      // 处理每个策略
      for (const policy of policies) {
        const resourceData = resourceMap.get(policy.resource);

        if (!resourceData) {
          console.warn(
            `${resourceType} ${policy.resource} not found, marking for deletion`,
          );
          deleteIds.push(policy._id.toString());
          continue;
        }

        const updateData: any = {
          resourceData,
          filters: handler.filterBuilder(resourceData),
          title: resourceData[handler.nameField],
        };

        updates.push({
          updateOne: {
            filter: { _id: policy._id },
            update: { $set: updateData },
          },
        });

        // 当更新操作达到批次大小时，立即执行
        if (updates.length >= 1000) {
          await this.batchUpdateFilterData(updates);
          updates.length = 0;
        }
      }
    } catch (error) {
      console.error(`Failed to process batch for ${resourceType}:`, error);
    }
  }

  /**
   * 批量更新过滤数据
   * @param operations 批量操作数组
   */
  private async batchUpdateFilterData(operations: any[]): Promise<void> {
    if (operations.length > 0) {
      await this.resourcePolicyModel.bulkWrite(operations);
      console.warn(`Updated ${operations.length} resource policies`);
    }
  }

  /**
   * 批量删除无效策略
   * @param ids 待删除的策略ID数组
   */
  private async batchDeleteInvalidPolicies(ids: string[]): Promise<void> {
    const deleteOperations = ids.map((id) => ({
      deleteOne: { filter: { _id: id } },
    }));

    if (deleteOperations.length > 0) {
      await this.resourcePolicyModel.bulkWrite(deleteOperations);
      console.warn(
        `Deleted ${deleteOperations.length} invalid resource policies`,
      );
    }
  }
}
