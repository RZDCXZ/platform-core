import { promises as fs } from "fs";
import { join } from "path";

import { Injectable, Logger } from "@nestjs/common";
import { InjectConnection } from "@nestjs/mongoose";
import { ContentChecker } from "@repo/shared-module/compliance/content-checker";
import {
  ContentFieldWithValue,
  ContentType,
  ComplianceStatus,
  FieldCheckResult,
} from "@repo/shared-module/compliance/types";
import dayjs from "dayjs";
import { Connection } from "mongoose";
import * as XLSX from "xlsx";

import { settings } from "src/config";
import { mutiload } from "src/lib/s3";

/**
 * 历史数据合规检查服务
 * 专门用于对历史数据进行批量合规检查
 */
@Injectable()
export class HistoricalComplianceService {
  private readonly logger = new Logger(HistoricalComplianceService.name);
  private readonly batchSize = 1000;
  private rejectData: Map<string, any[]> = new Map();
  private readonly contentChecker: ContentChecker;

  constructor(
    @InjectConnection()
    private readonly connection: Connection,
  ) {
    // 初始化内容检查器
    this.contentChecker = new ContentChecker({
      serviceName: "HistoricalComplianceService",
      debug: settings.compliance?.debug || false,
      appId: settings.compliance?.volc?.appId || "",
      accountId: settings.compliance?.volc?.accountId || "",
      accessKeyId: settings.compliance?.volc?.accessKeyId || "",
      accessSecretKey: settings.compliance?.volc?.secretKey || "",
      useMock: settings.compliance.mock || false,
    });
  }

  /**
   * 处理主任务 - 直接按批次查询数据库并执行合规检查
   * @param customFilters 自定义过滤条件，key为集合名，value为MongoDB查询条件
   */
  async historicalComplianceCheck(
    customFilters?: Record<string, any>,
  ): Promise<{ reportUrl?: string; totalRejects: number }> {
    try {
      // 初始化数据存储
      this.rejectData.clear();

      const collections = ["virtualdevices", "pods", "podmembers", "users"];

      // 直接处理每个集合
      for (const collectionName of collections) {
        const customFilter = customFilters?.[collectionName];
        await this.processCollectionDirectly(collectionName, customFilter);
      }

      // 生成Excel报告并上传
      const reportResult = await this.generateExcelReport();

      // 计算总拒绝数量
      const totalRejects = Array.from(this.rejectData.values()).reduce(
        (sum, data) => sum + data.length,
        0,
      );

      this.logger.log("Historical compliance check completed for job");
      this.logger.log(
        "Excel report generated and uploaded to MinIO with separate sheets for each resource type",
      );
      this.logger.log(`Total rejected fields: ${totalRejects}`);

      return {
        reportUrl: reportResult.reportUrl,
        totalRejects,
      };
    } catch (error) {
      this.logger.error("Filed to process main task:", error);
      throw error;
    }
  }

  /**
   * 直接处理集合数据，不使用队列
   */
  private async processCollectionDirectly(
    collectionName: string,
    filter?: any,
  ): Promise<void> {
    this.logger.log(
      `Starting direct processing for collection: ${collectionName}`,
    );

    try {
      // 获取MongoDB集合
      const collection = this.connection.collection(collectionName);

      // 获取集合的过滤条件
      const queryFilter = filter || this.getFilterForCollection(collectionName);

      this.logger.log(
        `Using filter for collection ${collectionName}:`,
        JSON.stringify(queryFilter),
      );

      // 获取总文档数
      const totalDocs = await collection.countDocuments(queryFilter);
      this.logger.log(
        `Collection ${collectionName} has ${totalDocs} documents to process with current filter`,
      );

      if (totalDocs === 0) {
        this.logger.log(
          `No documents found in collection ${collectionName} with current filter`,
        );
        return;
      }

      // 计算批次数
      const totalBatches = Math.ceil(totalDocs / this.batchSize);
      this.logger.log(
        `Collection ${collectionName} will be processed in ${totalBatches} batches`,
      );

      // 分批处理
      for (let batchIndex = 0; batchIndex < totalBatches; batchIndex++) {
        const skip = batchIndex * this.batchSize;

        try {
          // 获取当前批次的文档
          const docs = await collection
            .find(queryFilter)
            .skip(skip)
            .limit(this.batchSize)
            .toArray();

          if (docs.length === 0) {
            this.logger.log(
              `Batch ${batchIndex + 1} for collection ${collectionName} is empty`,
            );
            continue;
          }

          // 直接处理批次合规检查
          await this.processBatchComplianceCheck(collectionName, docs);

          this.logger.log(
            `Completed batch ${batchIndex + 1}/${totalBatches} for collection ${collectionName} with ${docs.length} documents`,
          );
        } catch (error) {
          this.logger.error(
            `Error processing batch ${batchIndex + 1} for collection ${collectionName}:`,
            error,
          );
        }
      }

      this.logger.log(
        `Completed direct processing for collection: ${collectionName}`,
      );
    } catch (error) {
      this.logger.error(
        `Error processing collection ${collectionName}:`,
        error,
      );
      throw error;
    }
  }

  /**
   * 处理批次合规检查
   */
  private async processBatchComplianceCheck(
    collectionName: string,
    docs: any[],
  ): Promise<void> {
    const batchResults: any[] = [];

    for (const doc of docs) {
      try {
        // 获取需要检查的字段配置
        const fieldsConfig = this.getFieldsForCollection(collectionName);
        const contentFields: ContentFieldWithValue[] = [];

        // 构建内容字段数据
        for (const fieldConfig of fieldsConfig) {
          let fieldValue: any;

          // 处理嵌套字段，如 "child.name"
          if (fieldConfig.name.includes(".")) {
            const fieldPath = fieldConfig.name.split(".");
            fieldValue = fieldPath.reduce((obj, key) => obj && obj[key], doc);
          } else {
            fieldValue = doc[fieldConfig.name];
          }

          if (fieldValue && typeof fieldValue === "string") {
            contentFields.push({
              fieldName: fieldConfig.name,
              contentType: fieldConfig.type,
              value: fieldValue,
              bizType: fieldConfig.bizType,
            });
          }
        }

        // 执行合规检查
        const fieldResults: FieldCheckResult[] = [];
        for (const field of contentFields) {
          const result = await this.contentChecker.checkContent(field);
          fieldResults.push(result);
        }

        // 记录被拒绝的字段
        await this.logRejectedFields(
          collectionName,
          doc._id.toString(),
          fieldResults,
          contentFields,
        );

        // 计算总体状态
        const hasViolation = fieldResults.some(
          (r) => r.status === ComplianceStatus.REJECT,
        );
        const hasError = fieldResults.some(
          (r) => r.status === ComplianceStatus.ERROR,
        );

        let overallStatus: ComplianceStatus;
        if (hasError) {
          overallStatus = ComplianceStatus.ERROR;
        } else if (hasViolation) {
          overallStatus = ComplianceStatus.REJECT;
        } else {
          overallStatus = ComplianceStatus.PASS;
        }

        const checkResult = {
          resourceId: doc._id.toString(),
          fieldResults,
          overallStatus,
          checkedAt: Date.now(),
        };

        batchResults.push(checkResult);
      } catch (error) {
        this.logger.error(
          `Failed to process document ${doc._id} in collection ${collectionName}:`,
          error,
        );
      }
    }
  }

  /**
   * 根据集合名称获取需要检查的字段配置（包含字段名和类型）
   * 配置与各个合规服务中的 COMPLIANCE_FIELD_CONFIGS 保持一致
   */
  private getFieldsForCollection(collectionName: string): Array<{
    name: string;
    type: ContentType;
    bizType: string;
  }> {
    switch (collectionName) {
      case "virtualdevices":
        return [
          {
            name: "avatar",
            type: ContentType.IMAGE,
            bizType: "VIRTUAL_DEVICES_AVATAR",
          },
          {
            name: "name",
            type: ContentType.TEXT,
            bizType: "VIRTUAL_DEVICES_NAME",
          },
          {
            name: "prompt",
            type: ContentType.TEXT,
            bizType: "VIRTUAL_DEVICES_PROMPT",
          },
          {
            name: "story",
            type: ContentType.TEXT,
            bizType: "VIRTUAL_DEVICES_STORY",
          },
          {
            name: "child.name",
            type: ContentType.TEXT,
            bizType: "VIRTUAL_DEVICES_CHILD_NAME",
          },
          {
            name: "child.avatarUrl",
            type: ContentType.IMAGE,
            bizType: "VIRTUAL_DEVICES_CHILD_AVATAR",
          },
        ];
      case "pods":
        return [
          { name: "title", type: ContentType.TEXT, bizType: "PODS_NAME" },
        ];
      case "podmembers":
        return [
          {
            name: "alias",
            type: ContentType.TEXT,
            bizType: "PODS_MEMBER_ALIAS",
          },
        ];
      case "users":
        return [
          { name: "avatar", type: ContentType.IMAGE, bizType: "USER_AVATAR" },
          { name: "intro", type: ContentType.TEXT, bizType: "USER_INTRO" },
          {
            name: "nickname",
            type: ContentType.TEXT,
            bizType: "USER_NICKNAME",
          },
          {
            name: "username",
            type: ContentType.TEXT,
            bizType: "USER_USERNAME",
          },
        ];
      default:
        this.logger.warn(
          `Unknown collection: ${collectionName}, using default fields`,
        );
        return [{ name: "title", type: ContentType.TEXT, bizType: "" }];
    }
  }

  /**
   * 根据集合名称获取查询过滤条件
   * 可以根据具体需求为不同集合设置不同的过滤条件
   */
  private getFilterForCollection(collectionName: string): any {
    switch (collectionName) {
      case "virtualdevices":
        // 只检查有名称或头像的虚拟设备
        return {
          $or: [
            { name: { $exists: true, $ne: null, $nin: [""] } },
            { avatar: { $exists: true, $ne: null, $nin: [""] } },
            { prompt: { $exists: true, $ne: null, $nin: [""] } },
            { story: { $exists: true, $ne: null, $nin: [""] } },
            { "child.name": { $exists: true, $ne: null, $nin: [""] } },
            { "child.avatarUrl": { $exists: true, $ne: null, $nin: [""] } },
          ],
        };
      case "pods":
        // 只检查有标题的泡泡屋
        return {
          title: { $exists: true, $ne: null, $nin: [""] },
        };
      case "podmembers":
        // 只检查有别名的泡泡屋成员
        return {
          alias: { $exists: true, $ne: null, $nin: [""] },
        };
      case "users":
        // 只检查有头像、简介、昵称或用户名的用户，且 scope 为 bubblepal.haivivi.cn 或者没有 scope 字段
        return {
          $and: [
            {
              $or: [
                { avatar: { $exists: true, $ne: null, $nin: [""] } },
                { intro: { $exists: true, $ne: null, $nin: [""] } },
                { nickname: { $exists: true, $ne: null, $nin: [""] } },
                { username: { $exists: true, $ne: null, $nin: [""] } },
              ],
            },
            {
              $or: [
                { scope: "bubblepal.haivivi.cn" },
                { scope: { $exists: false } },
              ],
            },
          ],
        };
      default:
        // 默认不过滤，检查所有文档
        return {};
    }
  }

  /**
   * 记录被拒绝的字段到内存
   */
  private async logRejectedFields(
    resourceName: string,
    resourceId: string,
    fieldResults: FieldCheckResult[],
    contentFields: ContentFieldWithValue[],
  ): Promise<void> {
    try {
      const rejectedFields = fieldResults.filter(
        (result) => result.status === ComplianceStatus.REJECT,
      );

      if (rejectedFields.length === 0) {
        return;
      }

      for (const field of rejectedFields) {
        // 查找对应的字段值
        const contentField = contentFields.find(
          (cf) => cf.fieldName === field.fieldName,
        );
        const fieldValue = contentField ? contentField.value : "";

        // 收集数据到内存
        if (!this.rejectData.has(resourceName)) {
          this.rejectData.set(resourceName, []);
        }
        this.rejectData.get(resourceName)!.push({
          资源名称: resourceName,
          资源ID: resourceId,
          检查字段: field.fieldName,
          字段值: fieldValue,
          检查结果: field.status,
        });
      }
    } catch (error) {
      this.logger.error("Failed to log rejected fields:", error);
    }
  }

  /**
   * 生成Excel报告，每个资源类型保存在独立的sheet中
   */
  private async generateExcelReport(): Promise<{ reportUrl?: string }> {
    const timestamp = dayjs().format("YYYYMMDDHHmmss");
    try {
      // 确保debug目录存在
      const debugDir = join(process.cwd(), "debug");
      await fs.mkdir(debugDir, { recursive: true });

      // 创建一个新的工作簿
      const workbook = XLSX.utils.book_new();

      // 为每个资源类型创建独立的sheet
      for (const [resourceName, data] of this.rejectData.entries()) {
        if (data.length > 0) {
          // 创建worksheet数据
          const worksheetData = [
            // 表头
            ["资源名称", "资源ID", "检查字段", "字段值", "检查结果"],
            // 数据行
            ...data.map((record) => [
              record.资源名称,
              record.资源ID,
              record.检查字段,
              record.字段值,
              record.检查结果,
            ]),
          ];

          // 创建worksheet
          const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);

          // 设置列宽
          worksheet["!cols"] = [
            { wch: 15 }, // 资源名称
            { wch: 20 }, // 资源ID
            { wch: 15 }, // 检查字段
            { wch: 30 }, // 字段值
            { wch: 12 }, // 检查结果
          ];

          // 添加到工作簿，sheet名称使用资源类型
          XLSX.utils.book_append_sheet(workbook, worksheet, resourceName);
          this.logger.log(
            `Added sheet for ${resourceName} with ${data.length} records`,
          );
        }
      }

      // 如果没有任何数据，创建一个空的汇总sheet
      if (this.rejectData.size === 0) {
        const summaryData = [
          ["合规检查结果汇总"],
          ["生成时间", new Date().toLocaleString("zh-CN")],
          ["检查结果", "无拒绝记录"],
        ];
        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(workbook, summarySheet, "汇总");
      } else {
        // 创建汇总sheet
        const summaryData = [
          ["合规检查拒绝字段汇总报告"],
          ["生成时间", new Date().toLocaleString("zh-CN")],
          [""],
          ["资源类型", "拒绝字段数量"],
          ...Array.from(this.rejectData.entries()).map(
            ([resourceName, data]) => [resourceName, data.length],
          ),
        ];
        const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
        summarySheet["!cols"] = [{ wch: 20 }, { wch: 15 }];
        XLSX.utils.book_append_sheet(workbook, summarySheet, "汇总");
      }

      // 保存Excel文件到本地
      const excelFile = join(debugDir, `compliance-reject-${timestamp}.xlsx`);
      XLSX.writeFile(workbook, excelFile);

      this.logger.log(`Generated Excel report: ${excelFile}`);
      this.logger.log(
        `Excel report contains ${this.rejectData.size} sheets with data`,
      );

      // 上传文件到MinIO
      try {
        const fileBuffer = await fs.readFile(excelFile);
        const fileName = `compliance-reports/compliance-reject-${timestamp}.xlsx`;

        const uploadResult = await mutiload({
          objName: fileName,
          file: fileBuffer,
          originalname: `compliance-reject-${timestamp}.xlsx`,
        });

        if (uploadResult.errCode === 0) {
          this.logger.log(
            `Successfully uploaded Excel report to MinIO: ${uploadResult.url}`,
          );

          // 删除本地文件以节省空间
          await fs.unlink(excelFile);
          this.logger.log(`Deleted local file: ${excelFile}`);

          return { reportUrl: uploadResult.url };
        } else {
          this.logger.error(
            "Failed to upload Excel report to MinIO:",
            uploadResult.error,
          );
          return { reportUrl: undefined };
        }
      } catch (uploadError) {
        this.logger.error(
          "Error uploading Excel report to MinIO:",
          uploadError,
        );
        return { reportUrl: undefined };
      }
    } catch (error) {
      this.logger.error("Failed to generate Excel report:", error);
      return { reportUrl: undefined };
    }
  }

  /**
   * 使用时间范围过滤进行合规检查
   * @param startDate 开始时间
   * @param endDate 结束时间
   * @param collections 要检查的集合，不传则检查所有集合
   */
  async historicalComplianceCheckByTimeRange(
    startDate: Date,
    endDate: Date,
    collections?: string[],
  ): Promise<{ reportUrl?: string; totalRejects: number }> {
    const timeFilter = {
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    };

    const customFilters: Record<string, any> = {};
    const targetCollections = collections || [
      "virtualdevices",
      "pods",
      "podmembers",
      "users",
    ];

    // 为每个集合设置时间过滤
    for (const collection of targetCollections) {
      const defaultFilter = this.getFilterForCollection(collection);
      customFilters[collection] = {
        $and: [defaultFilter, timeFilter],
      };
    }

    return this.historicalComplianceCheck(customFilters);
  }

  /**
   * 使用用户ID过滤进行合规检查
   * @param userIds 要检查的用户ID列表
   */
  async historicalComplianceCheckByUsers(
    userIds: string[],
  ): Promise<{ reportUrl?: string; totalRejects: number }> {
    const customFilters: Record<string, any> = {
      virtualdevices: {
        $and: [
          this.getFilterForCollection("virtualdevices"),
          { owner: { $in: userIds } },
        ],
      },
      users: {
        $and: [this.getFilterForCollection("users"), { _id: { $in: userIds } }],
      },
    };

    return this.historicalComplianceCheck(customFilters);
  }

  /**
   * 检查特定集合的合规性
   * @param collectionName 集合名称
   * @param customFilter 自定义过滤条件
   */
  async checkSingleCollection(
    collectionName: string,
    customFilter?: any,
  ): Promise<{ reportUrl?: string; totalRejects: number }> {
    try {
      this.rejectData.clear();
      await this.processCollectionDirectly(collectionName, customFilter);

      const reportResult = await this.generateExcelReport();
      const totalRejects = Array.from(this.rejectData.values()).reduce(
        (sum, data) => sum + data.length,
        0,
      );

      return {
        reportUrl: reportResult.reportUrl,
        totalRejects,
      };
    } catch (error) {
      this.logger.error(`Failed to check collection ${collectionName}:`, error);
      throw error;
    }
  }

  /**
   * 获取集合的默认过滤条件（公共方法）
   * @param collectionName 集合名称
   */
  getCollectionFilter(collectionName: string): any {
    return this.getFilterForCollection(collectionName);
  }
}
