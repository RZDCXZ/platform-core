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
  ContentFieldWithValue,
} from "@repo/shared-module/compliance/types";
import { Queue } from "bull";
import { Model } from "mongoose";
import { RedisClientType } from "redis";

import {
  ACTION_COMPLIANCE_CHECK_DEVICE_LOG,
  JOB_COMPLIANCE_CHECK_DEVICE_LOG,
} from "src/config/constants";
import { settings } from "src/config/settings";

import { DeviceLog, DeviceLogType } from "./entities/device-log.entity";

/**
 * DeviceLog合规服务
 * 继承基础合规服务，只实现DeviceLog特定的逻辑
 */
@Injectable()
export class DeviceLogComplianceService
  extends BaseComplianceService<DeviceLog>
  implements OnModuleDestroy
{
  /**
   * DeviceLog需要合规检查的字段配置
   */
  private static readonly COMPLIANCE_FIELD_CONFIGS: Record<
    string,
    FieldConfig
  > = {
    aiotInputText: {
      contentType: ContentType.TEXT,
      defaultContent: "聊天内容输入",
      bizType: "AIOT_INPUT_MESSAGE",
    },
    aiotOutputText: {
      contentType: ContentType.TEXT,
      defaultContent: "聊天内容输出",
      bizType: "AIOT_OUTPUT_MESSAGE",
    },
  };

  constructor(
    @InjectQueue(JOB_COMPLIANCE_CHECK_DEVICE_LOG)
    private readonly complianceQueue: Queue,
    @InjectModel(DeviceLog.name)
    private readonly deviceLogModel: Model<DeviceLog>,
    @Inject("REDIS_CLIENT") redisClient: RedisClientType,
  ) {
    // 创建服务配置（无论是否启用都需要创建，以满足父类构造函数要求）
    const config: BaseComplianceServiceConfig = {
      enabled: settings.compliance?.enabled ?? false,
      debug: settings.compliance?.debug ?? false,
      serviceName: "DeviceLogComplianceService",
      fieldConfigs: DeviceLogComplianceService.COMPLIANCE_FIELD_CONFIGS,
      windowConfig: {
        maxTasks: settings.compliance?.window?.deviceLog?.maxResources ?? 100,
        maxWindowTime:
          settings.compliance?.window?.deviceLog?.maxWindowTime ?? 60000,
        redisKeyPrefix: "compliance:device-log",
        windowKey: "device-log",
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
      //   }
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

  // ==================== 自定义方法 ====================

  /**
   * 提取 payload.text 内容
   */
  private extractTextFromPayload(payload?: string): string {
    if (!payload) return "";

    try {
      const parsedPayload = JSON.parse(payload);
      return parsedPayload.text || "";
    } catch (error) {
      this.logger.warn(`Failed to parse payload: ${error}`);
      return "";
    }
  }

  /**
   * 重写从提交的数据中提取需要进行合规检查的字段方法
   * 特殊处理：检查 payload.text 而不是直接的 payload 字段
   */
  protected extractComplianceFields(data: any): string[] {
    const fields: string[] = [];
    // 对于 device-log，只有当 payload 字段存在且不为空时，才检查 payload.text
    if (data.payload) {
      const textContent = this.extractTextFromPayload(data.payload);
      if (textContent.trim()) {
        if (data.type === DeviceLogType.AIOT_INPUT_MESSAGE) {
          fields.push("aiotInputText");
        } else if (data.type === DeviceLogType.AITO_OUTPUT_MESSAGE) {
          fields.push("aiotOutputText");
        }
      }
    }

    return fields;
  }

  /**
   * 重写更新任务中字段的当前值方法
   * 特殊处理：对于 payload.text 字段，从 payload JSON 中提取 text 内容
   */
  protected updateFieldsWithCurrentValues(
    taskFields: string[],
    resource: DeviceLog,
  ): ContentFieldWithValue[] {
    const updatedFields: ContentFieldWithValue[] = [];

    for (const fieldName of taskFields) {
      if (fieldName === "aiotInputText" || fieldName === "aiotOutputText") {
        const textContent = this.extractTextFromPayload(resource.payload);
        if (textContent.trim()) {
          const fieldConfig = this.config.fieldConfigs[fieldName];
          if (fieldConfig) {
            updatedFields.push({
              fieldName,
              contentType: fieldConfig.contentType,
              value: textContent,
              bizType: fieldConfig.bizType,
            });
          }
        } else {
          this.logger.debug(
            `Field ${fieldName} for resource ${resource.id} is now empty, skipping check`,
          );
        }
      }
    }

    return updatedFields;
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
      ACTION_COMPLIANCE_CHECK_DEVICE_LOG,
      data,
      {
        priority: 10,
        delay: 0,
      },
    );

    this.logger.log(
      `Enqueued device log compliance job ${job.id} with ${tasks.length} tasks (window: ${windowId})`,
    );
  }

  /**
   * 根据ID获取DeviceLog
   */
  protected async getResourceById(
    resourceId: string,
  ): Promise<DeviceLog | null> {
    return await this.deviceLogModel.findById(resourceId).exec();
  }

  /**
   * 更新DeviceLog - 特殊处理：更新 moderation 字段而不是 payload 字段
   */
  protected async updateResource(
    resourceId: string,
    updateData: any,
  ): Promise<void> {
    // 对于 device-log，我们不更新 payload 字段，而是更新 moderation 字段
    const moderationUpdate: any = {};

    // 检查是否有合规检查失败的字段
    let hasViolation = false;
    for (const [fieldPath, value] of Object.entries(updateData)) {
      if (
        fieldPath === "payload.text" &&
        value !==
          this.extractTextFromPayload(
            (await this.getResourceById(resourceId))?.payload,
          )
      ) {
        hasViolation = true;
        break;
      }
    }

    // 设置 moderation.flagged 字段
    moderationUpdate.moderation = {
      flagged: hasViolation,
    };
    this.logger.log(
      `Updating DeviceLog ${resourceId} moderation flag to ${hasViolation}`,
    );
    await this.deviceLogModel
      .findByIdAndUpdate(resourceId, { $set: moderationUpdate })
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
