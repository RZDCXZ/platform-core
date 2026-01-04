import { Logger } from "@nestjs/common";

import {
  ComplianceCheckResult,
  ComplianceCheckTask,
  ComplianceStatus,
  BatchResult,
  ResultRecorderConfig,
} from "./types";
import { MinioService } from "../oss";

/**
 * 合规检查结果记录器
 * 提供统一的结果记录、日志记录和存储功能
 */
export class ComplianceResultRecorder {
  private readonly logger: Logger;
  private readonly minioService?: MinioService;

  constructor(private readonly config: ResultRecorderConfig) {
    this.logger = new Logger(`${config.serviceName}ResultRecorder`);

    // 如果提供了 MinIO 配置，初始化 MinIO 服务
    if (config.minioConfig) {
      this.minioService = new MinioService(config.minioConfig);
    }
  }

  /**
   * 记录检查结果（仅日志，不存储）
   */
  async recordResult(result: ComplianceCheckResult): Promise<void> {
    try {
      // 只记录结构化日志，不进行存储
      this.logResult(result);
    } catch (error) {
      this.logger.error(
        `Failed to record compliance result for ${result.resourceId}:`,
        error,
      );
    }
  }

  /**
   * 记录成功的检查结果
   */
  async recordSuccessResult(
    resourceId: string,
    fieldResults: any[],
    overallStatus: ComplianceStatus,
  ): Promise<void> {
    const result: ComplianceCheckResult = {
      resourceId,
      fieldResults,
      overallStatus,
      checkedAt: Date.now(),
    };

    await this.recordResult(result);
  }

  /**
   * 记录错误结果
   */
  async recordErrorResult(
    task: ComplianceCheckTask,
    error: any,
  ): Promise<void> {
    const errorResult: ComplianceCheckResult = {
      resourceId: task.resourceId,
      fieldResults: [],
      overallStatus: ComplianceStatus.ERROR,
      checkedAt: Date.now(),
      error: error instanceof Error ? error.message : String(error),
    };

    this.logger.error(
      `Recording error result for task ${task.resourceId}:`,
      error,
    );
    await this.recordResult(errorResult);
  }

  /**
   * 记录资源未找到的结果
   */
  async recordResourceNotFoundResult(resourceId: string): Promise<void> {
    const result: ComplianceCheckResult = {
      resourceId,
      fieldResults: [],
      overallStatus: ComplianceStatus.ERROR,
      checkedAt: Date.now(),
      error: "Resource not found",
    };

    this.logger.warn(
      `Resource ${resourceId} not found, recording error result`,
    );
    await this.recordResult(result);
  }

  /**
   * 记录无字段检查的结果
   */
  async recordNoFieldsResult(resourceId: string): Promise<void> {
    const result: ComplianceCheckResult = {
      resourceId,
      fieldResults: [],
      overallStatus: ComplianceStatus.PASS,
      checkedAt: Date.now(),
    };

    this.logger.debug(`No fields to check for resource ${resourceId}`);
    await this.recordResult(result);
  }

  /**
   * 记录结构化日志
   */
  private logResult(result: ComplianceCheckResult): void {
    const logData = {
      resourceId: result.resourceId,
      overallStatus: result.overallStatus,
      fieldsChecked: result.fieldResults.length,
      rejectedFields: result.fieldResults.filter(
        (f) => f.status === ComplianceStatus.REJECT,
      ).length,
      errorFields: result.fieldResults.filter(
        (f) => f.status === ComplianceStatus.ERROR,
      ).length,
      hasError: !!result.error,
      checkedAt: new Date(result.checkedAt).toISOString(),
    };

    if (result.error) {
      this.logger.error(
        `Compliance check failed for ${result.resourceId}:`,
        logData,
      );
    } else {
      this.logger.debug(
        `Compliance check result for ${result.resourceId}:`,
        logData,
      );
    }
  }

  /**
   * 记录批处理统计
   */
  logBatchStats(
    total: number,
    success: number,
    failed: number,
    batchId: string,
  ): void {
    const batchStatsData = {
      batchId,
      batchSummary: {
        totalTasks: total,
        successfulTasks: success,
        failedTasks: failed,
        successRate:
          total > 0 ? ((success / total) * 100).toFixed(2) + "%" : "0%",
        failureRate:
          total > 0 ? ((failed / total) * 100).toFixed(2) + "%" : "0%",
      },
      completedAt: new Date().toISOString(),
      serviceName: this.config.serviceName,
    };

    this.logger.debug(
      "[BATCH_COMPLETED] Compliance check batch processing summary:",
      batchStatsData,
    );
  }

  /**
   * 存储批处理结果汇总
   * @param results 所有检查结果的数组
   * @param totalTasks 总任务数
   * @param successCount 成功数
   * @param errorCount 失败数
   * @param batchId 批处理ID（实际是窗口ID）
   */
  async storeBatchResults(
    results: ComplianceCheckResult[],
    totalTasks: number,
    successCount: number,
    errorCount: number,
    batchId: string,
  ): Promise<void> {
    try {
      // 按状态分类统计
      const statusStats = results.reduce(
        (acc, result) => {
          acc[result.overallStatus] = (acc[result.overallStatus] || 0) + 1;
          return acc;
        },
        {} as Record<string, number>,
      );

      // 字段级别统计
      const fieldStats = results.reduce(
        (acc, result) => {
          acc.totalFields += result.fieldResults.length;
          result.fieldResults.forEach((field) => {
            const status = field.status;
            acc.fieldsByStatus[status] = (acc.fieldsByStatus[status] || 0) + 1;
          });
          return acc;
        },
        {
          totalFields: 0,
          fieldsByStatus: {} as Record<string, number>,
        },
      );

      // 错误统计
      const errorTypes = results
        .filter((r) => r.error)
        .map((r) => r.error)
        .reduce(
          (acc, error) => {
            acc[error!] = (acc[error!] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>,
        );

      // 创建批处理结果对象
      const batchResult: BatchResult = {
        batchId,
        serviceName: this.config.serviceName,
        totalTasks,
        successfulTasks: successCount,
        failedTasks: errorCount,
        successRate:
          totalTasks > 0
            ? ((successCount / totalTasks) * 100).toFixed(2) + "%"
            : "0%",
        failureRate:
          totalTasks > 0
            ? ((errorCount / totalTasks) * 100).toFixed(2) + "%"
            : "0%",
        resourceStatusDistribution: statusStats,
        fieldLevelStats: fieldStats,
        errorSummary: {
          totalErrors: errorCount,
          errorTypes: Object.keys(errorTypes).length > 0 ? errorTypes : null,
        },
        individualResults: results,
        completedAt: new Date().toISOString(),
      };

      // 使用自定义存储函数或默认存储
      if (this.config.batchStoreFunction) {
        await this.config.batchStoreFunction(batchResult);
        this.logger.debug(
          `Batch result stored using custom function: ${batchResult.batchId}`,
        );
      } else {
        await this.defaultStoreBatchResult(batchResult);
      }
    } catch (error) {
      this.logger.error("Failed to store batch results:", error);
      // 存储失败不应该影响主流程，只记录错误
    }
  }

  /**
   * 默认批处理结果存储实现
   */
  private async defaultStoreBatchResult(
    batchResult: BatchResult,
  ): Promise<void> {
    // 记录到日志
    this.logger.debug("Storing batch result (default):", {
      batchId: batchResult.batchId,
      serviceName: batchResult.serviceName,
      totalTasks: batchResult.totalTasks,
      successfulTasks: batchResult.successfulTasks,
      failedTasks: batchResult.failedTasks,
      completedAt: batchResult.completedAt,
    });

    // 输出到本地文件便于调试（仅在启用调试时）
    if (this.config.debug) {
      try {
        const fs = await import("fs");
        const path = await import("path");

        const debugDir = path.join(
          process.cwd(),
          "debug",
          "compliance-results",
        );

        // 确保目录存在
        await fs.promises.mkdir(debugDir, { recursive: true });

        const fileName = `${batchResult.serviceName}-${batchResult.batchId}-${Date.now()}.json`;
        const filePath = path.join(debugDir, fileName);
        const content = JSON.stringify(batchResult, null, 2);

        await fs.promises.writeFile(filePath, content, "utf8");

        this.logger.debug(
          `Batch result saved to local file for debugging: ${filePath}`,
        );
      } catch (error) {
        this.logger.warn("Failed to save batch result to local file:", error);
        // 本地存储失败不影响主流程
      }
    }

    // 如果配置了 MinIO，存储到 MinIO
    if (this.minioService) {
      try {
        const fileName = `compliance-batch-results/${batchResult.batchId}.json`;
        const content = JSON.stringify(batchResult, null, 2);

        const url = await this.minioService.uploadObject(fileName, content, {
          contentType: "application/json",
        });

        this.logger.debug(`Batch result uploaded to MinIO: ${url}`);
      } catch (error) {
        this.logger.error("Failed to upload batch result to MinIO:", error);
        // 存储失败不影响主流程，只记录错误
      }
    } else {
      this.logger.warn(
        "No MinIO configuration found, batch result not stored to MinIO",
      );
    }
  }
}
