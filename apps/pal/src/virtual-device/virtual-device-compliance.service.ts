import { InjectQueue } from "@nestjs/bull";
import { Inject, Injectable, OnModuleDestroy } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { BaseComplianceService } from "@repo/shared-module/compliance/base-compliance.service";
import {
  ComplianceCheckTask,
  ContentType,
  BaseComplianceServiceConfig,
  FieldConfig,
  BatchComplianceCheckData,
} from "@repo/shared-module/compliance/types";
import { flattenObject } from "@repo/ts-utils/object";
import { Queue } from "bull";
import { Model } from "mongoose";
import { RedisClientType } from "redis";

import {
  ACTION_COMPLIANCE_CHECK_VIRTUAL_DEVICE,
  JOB_COMPLIANCE_CHECK_VIRTUAL_DEVICE,
} from "src/config/constants";
import { settings } from "src/config/settings";

import { VirtualDevice } from "./entities/virtual-device.entity";

/**
 * 虚拟设备合规服务
 * 继承基础合规服务，只实现虚拟设备特定的逻辑
 */
@Injectable()
export class VirtualDeviceComplianceService
  extends BaseComplianceService<VirtualDevice>
  implements OnModuleDestroy
{
  /**
   * 虚拟设备需要合规检查的字段配置
   */
  private static readonly COMPLIANCE_FIELD_CONFIGS: Record<
    string,
    FieldConfig
  > = {
    avatar: {
      contentType: ContentType.IMAGE,
      defaultContent: "https://static.haivivi.cn/bubblepal/common/illegal.jpeg",
      bizType: "VIRTUAL_DEVICES_AVATAR",
    },
    name: {
      contentType: ContentType.TEXT,
      defaultContent: "内容违规",
      bizType: "VIRTUAL_DEVICES_NAME",
    },
    prompt: {
      contentType: ContentType.TEXT,
      defaultContent: "内容违规",
      bizType: "VIRTUAL_DEVICES_PROMPT",
    },
    story: {
      contentType: ContentType.TEXT,
      defaultContent: "内容违规",
      bizType: "VIRTUAL_DEVICES_STORY",
    },
    "child.name": {
      contentType: ContentType.TEXT,
      defaultContent: "内容违规",
      bizType: "VIRTUAL_DEVICES_CHILD_NAME",
    },
    "child.avatarUrl": {
      contentType: ContentType.IMAGE,
      defaultContent: "https://static.haivivi.cn/bubblepal/common/illegal.jpeg",
      bizType: "VIRTUAL_DEVICES_CHILD_AVATAR",
    },
  };

  constructor(
    @InjectQueue(JOB_COMPLIANCE_CHECK_VIRTUAL_DEVICE)
    private readonly complianceQueue: Queue,
    @InjectModel(VirtualDevice.name)
    private readonly virtualDeviceModel: Model<VirtualDevice>,
    @Inject("REDIS_CLIENT") redisClient: RedisClientType,
  ) {
    // 创建服务配置（无论是否启用都需要创建，以满足父类构造函数要求）
    const config: BaseComplianceServiceConfig = {
      enabled: settings.compliance?.enabled ?? false,
      debug: settings.compliance?.debug ?? false,
      serviceName: "VirtualDeviceComplianceService",
      fieldConfigs: VirtualDeviceComplianceService.COMPLIANCE_FIELD_CONFIGS,
      windowConfig: {
        maxTasks:
          settings.compliance?.window?.virtualDevice?.maxResources ?? 100,
        maxWindowTime:
          settings.compliance?.window?.virtualDevice?.maxWindowTime ?? 60000,
        redisKeyPrefix: "compliance:virtual-device",
        windowKey: "virtual-device",
      },
      // 传递结果记录器配置，包含 MinIO 配置
      // resultRecorderConfig: {
      //   minioConfig: {
      //     endpoint: settings.oss.endpoint,
      //     accessKeyId: settings.oss.accessKeyId,
      //     accessKeySecret: settings.oss.accessKeySecret,
      //     bucket: settings.oss.bucket,
      //     region: settings.oss.region,
      //     forcePathStyle: settings.oss.forcePathStyle,
      //     requestTimeout: settings.oss.requestTimeout,
      //     maxSockets: settings.oss.maxSockets,
      //     domain: settings.oss.domain,
      //     prefix: settings.oss.prefix,
      //   },
      // },
      contentCheckerConfig: {
        appId: settings.compliance?.volc?.appId || "",
        accountId: settings.compliance?.volc?.accountId || "",
        accessKeyId: settings.compliance?.volc?.accessKeyId || "",
        accessSecretKey: settings.compliance?.volc?.secretKey || "",
        useMock: settings.compliance.mock || false,
      },
    };

    // 必须先调用 super() 构造函数
    super(config, redisClient);
  }

  async onModuleDestroy() {
    await this.onDestroy();
  }

  // ==================== 实现抽象方法 ====================

  /**
   * 将任务批量加入队列
   */
  protected async enqueueTasks(
    tasks: ComplianceCheckTask[],
    windowId: string,
  ): Promise<void> {
    const data: BatchComplianceCheckData = {
      windowId,
      tasks,
    };

    const job = await this.complianceQueue.add(
      ACTION_COMPLIANCE_CHECK_VIRTUAL_DEVICE,
      data,
      {
        priority: 10,
        delay: 0,
      },
    );

    this.logger.log(
      `Enqueued virtual device compliance job ${job.id} with ${tasks.length} tasks (window: ${windowId})`,
    );
  }

  /**
   * 根据ID获取虚拟设备
   */
  protected async getResourceById(
    resourceId: string,
  ): Promise<VirtualDevice | null> {
    return await this.virtualDeviceModel.findById(resourceId).exec();
  }

  /**
   * 更新虚拟设备
   */
  protected async updateResource(
    resourceId: string,
    updateData: any,
  ): Promise<void> {
    // 将嵌套对象转换为点号表示法，避免覆盖嵌套对象的其他字段
    const flatUpdateData = flattenObject(updateData);
    await this.virtualDeviceModel
      .findByIdAndUpdate(resourceId, { $set: flatUpdateData })
      .exec();
  }

  // ==================== 可选的自定义方法 ====================

  /**
   * 提供自定义批处理存储函数（如果需要的话）
   */
  protected getCustomBatchStoreFunction():
    | ((batchResult: any) => Promise<void>)
    | undefined {
    // 如果需要自定义批处理存储逻辑，可以在这里返回函数
    // return this.customBatchStoreFunction.bind(this);
    return undefined;
  }

  /**
   * 自定义批处理存储函数实现（可选）
   */
  private async customBatchStoreFunction(batchResult: any): Promise<void> {
    // TODO: 实现业务特定的批处理存储逻辑
    // 例如：存储到 MinIO、特定数据库表等
    // await this.minioService.uploadObject(
    //   'compliance-batch-results',
    //   `${batchResult.batchId}.json`,
    //   JSON.stringify(batchResult)
    // );

    this.logger.debug(
      `Custom storing batch result ${batchResult.batchId} with ${batchResult.totalTasks} tasks at ${batchResult.completedAt}`,
    );
  }
}
