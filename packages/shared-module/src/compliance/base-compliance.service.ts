import { Logger } from "@nestjs/common";
import { RedisClientType } from "redis";

import { ContentChecker } from "./content-checker";
import { ComplianceResultRecorder } from "./result-recorder";
import {
  ComplianceCheckTask,
  ComplianceCheckResult,
  ComplianceStatus,
  FieldCheckResult,
  ContentFieldWithValue,
  ContentType,
  WindowAggregatorConfig,
  BaseComplianceServiceConfig,
  BatchResult,
  ResultRecorderConfig,
  ContentCheckerConfig,
} from "./types";
import { ComplianceUtils } from "./utils";
import { WindowAggregator } from "./window-aggregator";

/**
 * 基础合规检查服务
 * 提供通用的合规检查逻辑和流程管理
 */
export abstract class BaseComplianceService<T> {
  protected readonly logger: Logger;
  protected windowAggregator!: WindowAggregator;
  protected resultRecorder!: ComplianceResultRecorder;
  protected contentChecker!: ContentChecker;
  protected enabled: boolean;

  constructor(
    protected readonly config: BaseComplianceServiceConfig,
    protected readonly redisClient: RedisClientType,
  ) {
    this.logger = new Logger(config.serviceName);
    this.enabled = config.enabled ?? false;
    this.initializeComponents();
  }

  /**
   * 初始化组件
   */
  private initializeComponents() {
    this.initializeWindowAggregator();
    this.initializeResultRecorder();
    this.initializeContentChecker();
  }

  /**
   * 初始化窗口聚合器
   */
  private initializeWindowAggregator() {
    const windowConfig: WindowAggregatorConfig = {
      enabled: this.config.enabled ?? false,
      maxTasks: this.config.windowConfig.maxTasks,
      maxWindowTime: this.config.windowConfig.maxWindowTime,
      redisKeyPrefix: this.config.windowConfig.redisKeyPrefix,
    };

    this.windowAggregator = new WindowAggregator(
      windowConfig,
      (tasks, windowId) => this.enqueueTasks(tasks, windowId),
      this.redisClient!,
      this.config.windowConfig.windowKey,
    );

    this.logger.debug(
      `${this.config.serviceName} window aggregator initialized`,
    );
  }

  /**
   * 初始化结果记录器
   */
  private initializeResultRecorder() {
    // 如果配置中提供了完整的结果记录器配置，使用它
    // 否则使用默认配置
    const recorderConfig: ResultRecorderConfig = {
      serviceName: this.config.serviceName,
      // 子类可以通过重写 getCustomBatchStoreFunction 来提供自定义批处理存储函数
      batchStoreFunction: this.getCustomBatchStoreFunction(),
      debug: this.config.debug ?? false,
      minioConfig: this.config.resultRecorderConfig?.minioConfig,
    };

    this.resultRecorder = new ComplianceResultRecorder(recorderConfig);
    this.logger.debug(`${this.config.serviceName} result recorder initialized`);
  }

  /**
   * 初始化内容检查器
   */
  private initializeContentChecker() {
    const checkerConfig: ContentCheckerConfig = {
      serviceName: this.config.serviceName,
      appId: this.config.contentCheckerConfig.appId,
      accountId: this.config.contentCheckerConfig.accountId,
      debug: this.config.debug ?? false,
      accessKeyId: this.config.contentCheckerConfig.accessKeyId,
      accessSecretKey: this.config.contentCheckerConfig.accessSecretKey,
      useMock: this.config.contentCheckerConfig.useMock,
      mockDelay: this.config.contentCheckerConfig.mockDelay,
    };
    this.contentChecker = new ContentChecker(checkerConfig);
    this.logger.debug(`${this.config.serviceName} content checker initialized`);
  }

  /**
   * 获取自定义批处理存储函数（子类可重写）
   */
  protected getCustomBatchStoreFunction():
    | ((batchResult: BatchResult) => Promise<void>)
    | undefined {
    return undefined;
  }

  /**
   * 触发合规检查
   */
  async triggerComplianceCheck(
    resourceId: string,
    submittedFields: Record<string, any>,
  ): Promise<void> {
    if (!this.enabled) {
      this.logger.debug(
        `Compliance check skipped for resource ${resourceId} (disabled by configuration)`,
      );
      return;
    }

    const fields = this.extractComplianceFields(submittedFields);

    if (fields.length === 0) {
      return;
    }

    const task: ComplianceCheckTask = {
      resourceId,
      fields,
    };

    await this.windowAggregator.addTask(task);
  }

  /**
   * 从提交的数据中提取需要进行合规检查的字段
   */
  protected extractComplianceFields(data: any): string[] {
    const fields: string[] = [];
    const fieldConfigKeys = Object.keys(this.config.fieldConfigs);

    for (const fieldName of fieldConfigKeys) {
      const value = ComplianceUtils.getFieldValue(data, fieldName);
      if (ComplianceUtils.shouldCheckField(value)) {
        fields.push(fieldName);
      }
    }

    return fields;
  }

  /**
   * 根据字段名确定内容类型
   */
  protected getFieldContentType(fieldName: string): ContentType {
    const config = this.config.fieldConfigs[fieldName];
    return config ? config.contentType : ContentType.TEXT;
  }

  /**
   * 根据字段名确定业务类型
   */
  protected getFieldBizType(fieldName: string): string {
    const config = this.config.fieldConfigs[fieldName];
    return config ? config.bizType || "default" : "default";
  }

  /**
   * 获取字段默认内容
   */
  protected getFieldDefaultContent(fieldName: string): string {
    const config = this.config.fieldConfigs[fieldName];
    return config ? config.defaultContent : "";
  }

  /**
   * 批量处理合规检查任务
   */
  async processBatchTasks(
    tasks: ComplianceCheckTask[],
    windowId: string,
  ): Promise<void> {
    this.logger.debug(
      `Processing ${tasks.length} ${this.config.serviceName} compliance tasks (window: ${windowId})`,
    );

    let successCount = 0;
    let errorCount = 0;
    const allResults: ComplianceCheckResult[] = [];

    for (const task of tasks) {
      try {
        const result = await this.processTask(task);
        if (result) {
          allResults.push(result);
          if (result.overallStatus === ComplianceStatus.ERROR) {
            errorCount++;
          } else {
            successCount++;
          }
        }
      } catch (error) {
        this.logger.error(
          `Failed to process task for resource ${task.resourceId}:`,
          error,
        );
        errorCount++;
      }
    }

    // 记录批处理统计
    this.resultRecorder.logBatchStats(
      tasks.length,
      successCount,
      errorCount,
      windowId,
    );

    // 存储批处理结果
    if (allResults.length > 0) {
      this.logger.debug(
        `Storing batch results for window ${windowId}: ${allResults.length} results`,
      );
      await this.resultRecorder.storeBatchResults(
        allResults,
        tasks.length,
        successCount,
        errorCount,
        windowId,
      );
    }
  }

  /**
   * 处理单个任务
   */
  protected async processTask(
    task: ComplianceCheckTask,
  ): Promise<ComplianceCheckResult | null> {
    try {
      // 获取资源最新数据（由子类实现）
      const resource = await this.getResourceById(task.resourceId);

      if (!resource) {
        await this.resultRecorder.recordResourceNotFoundResult(task.resourceId);
        return {
          resourceId: task.resourceId,
          fieldResults: [],
          overallStatus: ComplianceStatus.ERROR,
          checkedAt: Date.now(),
          error: "Resource not found",
        };
      }

      // 更新任务中字段的当前值
      const updatedFields = this.updateFieldsWithCurrentValues(
        task.fields,
        resource,
      );

      if (updatedFields.length === 0) {
        await this.resultRecorder.recordNoFieldsResult(task.resourceId);
        return {
          resourceId: task.resourceId,
          fieldResults: [],
          overallStatus: ComplianceStatus.PASS,
          checkedAt: Date.now(),
        };
      }

      // 执行合规检查
      const fieldResults = await this.contentChecker.checkFields(updatedFields);

      // 处理不合规字段
      const rejectedFields = fieldResults.filter(
        (result) => result.status === ComplianceStatus.REJECT,
      );
      if (rejectedFields.length > 0) {
        await this.replaceRejectedFieldsWithDefaults(
          task.resourceId,
          rejectedFields,
        );
      }

      // 计算总体状态
      const overallStatus =
        ComplianceUtils.calculateOverallStatus(fieldResults);

      // 创建结果对象
      const result: ComplianceCheckResult = {
        resourceId: task.resourceId,
        fieldResults,
        overallStatus,
        checkedAt: Date.now(),
      };

      // 记录成功结果
      await this.resultRecorder.recordSuccessResult(
        task.resourceId,
        fieldResults,
        overallStatus,
      );

      return result;
    } catch (error) {
      // 处理检查过程中的异常
      await this.resultRecorder.recordErrorResult(task, error);

      return {
        resourceId: task.resourceId,
        fieldResults: [],
        overallStatus: ComplianceStatus.ERROR,
        checkedAt: Date.now(),
        error: error instanceof Error ? error.message : String(error),
      };
    }
  }

  /**
   * 更新任务中字段的当前值
   */
  protected updateFieldsWithCurrentValues(
    taskFields: string[],
    resource: T,
  ): ContentFieldWithValue[] {
    const updatedFields: ContentFieldWithValue[] = [];

    for (const fieldName of taskFields) {
      const currentValue = ComplianceUtils.getFieldValue(resource, fieldName);

      if (ComplianceUtils.shouldCheckField(currentValue)) {
        updatedFields.push({
          fieldName,
          contentType: this.getFieldContentType(fieldName),
          value: String(currentValue),
          bizType: this.getFieldBizType(fieldName),
        });
      } else {
        this.logger.debug(
          `Field ${fieldName} for resource ${(resource as any).id} is now empty or null, skipping check`,
        );
      }
    }

    return updatedFields;
  }

  /**
   * 用默认内容替换不合规字段
   */
  protected async replaceRejectedFieldsWithDefaults(
    resourceId: string,
    rejectedFields: FieldCheckResult[],
  ): Promise<void> {
    const updateData: any = {};

    for (const rejectedField of rejectedFields) {
      const defaultContent = this.getFieldDefaultContent(
        rejectedField.fieldName,
      );
      if (defaultContent) {
        this.setNestedFieldValue(
          updateData,
          rejectedField.fieldName,
          defaultContent,
        );

        this.logger.warn(
          `Replaced rejected field '${rejectedField.fieldName}' with default content for resource ${resourceId}`,
        );
      }
    }

    if (Object.keys(updateData).length > 0) {
      try {
        await this.updateResource(resourceId, updateData);
        this.logger.debug(
          `Updated ${Object.keys(updateData).length} rejected fields with defaults for resource ${resourceId}`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to update rejected fields for resource ${resourceId}:`,
          error,
        );
      }
    }
  }

  /**
   * 设置嵌套字段值（支持点号路径）
   */
  protected setNestedFieldValue(obj: any, fieldPath: string, value: any): void {
    const keys = fieldPath.split(".");
    const lastKey = keys.pop()!;

    let current = obj;
    for (const key of keys) {
      if (!(key in current)) {
        current[key] = {};
      }
      current = current[key];
    }

    current[lastKey] = value;
  }

  /**
   * 销毁时清理资源
   */
  async onDestroy(): Promise<void> {
    await this.windowAggregator.destroy();
  }

  // ==================== 抽象方法（子类必须实现） ====================

  /**
   * 将任务批量加入队列（由子类实现）
   */
  protected abstract enqueueTasks(
    tasks: ComplianceCheckTask[],
    windowId: string,
  ): Promise<void>;

  /**
   * 根据ID获取资源（由子类实现）
   */
  protected abstract getResourceById(resourceId: string): Promise<T | null>;

  /**
   * 更新资源（由子类实现）
   */
  protected abstract updateResource(
    resourceId: string,
    updateData: any,
  ): Promise<void>;
}
