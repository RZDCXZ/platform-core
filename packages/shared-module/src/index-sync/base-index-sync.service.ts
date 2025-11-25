import { Logger, OnApplicationBootstrap } from "@nestjs/common";
import { Model } from "mongoose";

/**
 * 索引同步配置选项
 */
export interface IndexSyncOptions {
  /** 全局开关 @default true */
  enabled?: boolean;
  /** 只在主实例执行（避免多实例并发创建）@default false */
  onlyOnPrimaryInstance?: boolean;
  /** 主实例标识的环境变量名 @default 'IS_PRIMARY_INSTANCE' */
  primaryInstanceEnvVar?: string;
  /** 失败时是否中断启动 @default false */
  failOnError?: boolean;
}

/**
 * 索引同步统计信息
 */
export interface IndexSyncStats {
  models: number;
  toCreate: number;
  toDrop: number;
  created: number;
  failed: number;
  /** 冗余索引列表：[modelName, indexName] */
  redundantIndexes: Array<[string, string]>;
}

/**
 * 索引同步服务基类
 *
 * 使用 Mongoose 内置的 diffIndexes() 和 createIndexes() 方法
 * 各个 app 继承此类并实现 getModels()
 *
 * 生命周期说明：
 * - 使用 OnApplicationBootstrap 钩子，在所有模块都初始化完成后执行
 * - 执行时机：所有模块的 onModuleInit 都已完成，应用即将准备就绪
 *
 * @example
 * ```typescript
 * @Injectable()
 * export class IndexSyncService extends BaseIndexSyncService {
 *   constructor(
 *     @InjectModel(User.name) private userModel: Model<User>,
 *   ) {
 *     super();
 *   }
 *
 *   protected getModels(): Model<any>[] {
 *     return [this.userModel];
 *   }
 * }
 * ```
 */
export abstract class BaseIndexSyncService implements OnApplicationBootstrap {
  private readonly logger = new Logger("IndexSync");

  /**
   * 获取需要同步的 Model 列表（由子类实现）
   */
  protected abstract getModels(): Model<any>[];

  /**
   * 获取配置选项（由子类可选实现）
   */
  protected getOptions(): IndexSyncOptions {
    return { enabled: true };
  }

  async onApplicationBootstrap() {
    const options = this.getOptions();

    // 1. 开关检查
    if (options.enabled === false) {
      this.logger.log("Index sync is disabled");
      return;
    }

    // 2. 主实例检查
    if (options.onlyOnPrimaryInstance) {
      const envVar = options.primaryInstanceEnvVar || "IS_PRIMARY_INSTANCE";
      if (process.env[envVar] !== "true") {
        this.logger.log("Skipped - not primary instance");
        return;
      }
    }

    // 3. 执行同步
    const models = this.getModels();
    const stats = await this.syncIndexes(models, options);

    // 4. 打印汇总
    this.printSummary(stats);
  }

  private async syncIndexes(
    models: Model<any>[],
    options: IndexSyncOptions,
  ): Promise<IndexSyncStats> {
    const startTime = Date.now();
    this.logger.log(
      `🔍 Starting index sync [env=${process.env.NODE_ENV}, models=${models.length}]`,
    );

    const stats: IndexSyncStats = {
      models: models.length,
      toCreate: 0,
      toDrop: 0,
      created: 0,
      failed: 0,
      redundantIndexes: [],
    };

    for (const model of models) {
      const modelName = model.modelName;

      try {
        // 使用 Mongoose 内置方法检测差异
        const diff = await model.diffIndexes();

        // 如果有差异，打印详细对比
        if (diff.toCreate.length > 0 || diff.toDrop.length > 0) {
          await this.printDetailedDiff(model, diff);
        }

        // 打印差异报告
        this.printDiffReport(modelName, diff);

        stats.toCreate += diff.toCreate.length;
        stats.toDrop += diff.toDrop.length;

        // 收集冗余索引信息
        for (const indexName of diff.toDrop) {
          stats.redundantIndexes.push([modelName, indexName]);
        }

        // 创建缺失索引
        if (diff.toCreate.length > 0) {
          await model.createIndexes();
          stats.created += diff.toCreate.length;
          this.logger.log(
            `✅ [${modelName}] Created ${diff.toCreate.length} indexes`,
          );
        }
      } catch (error: any) {
        stats.failed++;
        this.logger.error(
          `❌ [${modelName}] Failed:`,
          error?.stack || String(error),
        );

        if (error.code === 11000) {
          this.logger.error(
            `⚠️ [${modelName}] Duplicate key error - please clean data first!`,
          );
        }

        if (options.failOnError) {
          throw error;
        }
      }
    }

    const duration = Date.now() - startTime;
    this.logger.log(`Index sync took ${duration}ms`);

    return stats;
  }

  private printDiffReport(
    modelName: string,
    diff: { toCreate: any[]; toDrop: string[] },
  ) {
    if (diff.toDrop.length === 0 && diff.toCreate.length === 0) {
      this.logger.log(`✅ [${modelName}] All indexes in sync`);
      return;
    }

    if (diff.toCreate.length > 0) {
      this.logger.log(
        `📝 [${modelName}] Missing indexes: ${diff.toCreate.length}`,
      );
      diff.toCreate.forEach((idx) => {
        this.logger.log(`   - ${JSON.stringify(idx)}`);
      });
    }

    if (diff.toDrop.length > 0) {
      this.logger.warn(
        `⚠️ [${modelName}] Redundant indexes: ${diff.toDrop.length}`,
      );
      diff.toDrop.forEach((idx) => {
        this.logger.warn(`   - ${idx}`);
      });
    }
  }

  private printSummary(stats: IndexSyncStats) {
    let message: string;
    let logLevel: "log" | "warn" = "log";

    if (stats.failed > 0) {
      logLevel = "warn";
      message = `⚠️ Index sync completed with failures - ${stats.failed} models failed`;
    } else if (stats.toCreate === 0 && stats.toDrop === 0) {
      message = "✅ Index sync completed - all indexes in sync";
    } else if (stats.created > 0) {
      message = `✅ Index sync completed - ${stats.created} indexes created`;
    } else {
      message = "✅ Index sync completed";
    }

    this.logger[logLevel]({ message, stats });

    if (stats.toDrop > 0) {
      this.logger.warn(
        `⚠️ Found ${stats.toDrop} redundant indexes (not auto-deleted, please review manually):`,
      );
      for (const [modelName, indexName] of stats.redundantIndexes) {
        this.logger.warn(`   - [${modelName}] ${indexName}`);
      }
    }
  }

  /**
   * 打印索引的详细差异
   */
  private async printDetailedDiff(
    model: Model<any>,
    diff: { toCreate: any[]; toDrop: string[] },
  ) {
    const modelName = model.modelName;

    // 获取 MongoDB 中的现有索引
    const existingIndexes = await model.collection.indexes();

    // 获取 Schema 定义的索引
    const schemaIndexes = model.schema.indexes();

    // 对于每个要删除的索引，找到对应的 Schema 定义并比较
    for (const indexName of diff.toDrop) {
      const existing = existingIndexes.find((i: any) => i.name === indexName);
      if (!existing) continue;

      // 尝试找到 key 相同的 Schema 定义
      const matchingSchema = schemaIndexes.find(([schemaKey]) => {
        return JSON.stringify(schemaKey) === JSON.stringify(existing.key);
      });

      if (matchingSchema) {
        const [, schemaOptions] = matchingSchema;
        this.logger.warn(
          `🔍 [${modelName}] Index options mismatch: "${indexName}"`,
        );
        this.logger.warn(
          `   MongoDB:  ${JSON.stringify(this.extractRelevantOptions(existing))}`,
        );
        this.logger.warn(`   Schema:   ${JSON.stringify(schemaOptions || {})}`);
      }
    }
  }

  /**
   * 提取用于比较的相关选项（排除 v, name, key, ns 等元数据）
   */
  private extractRelevantOptions(index: any): Record<string, any> {
    const options = { ...index };
    delete options.v;
    delete options.name;
    delete options.key;
    delete options.ns;
    return options;
  }
}
