/**
 * MongoDB 索引同步模块
 *
 * 使用 Mongoose 内置的 diffIndexes() 和 createIndexes() 方法
 * 提供跨应用的统一索引同步解决方案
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
 *
 *   protected getOptions(): IndexSyncOptions {
 *     return {
 *       enabled: true,
 *       failOnError: process.env.NODE_ENV !== "production",
 *     };
 *   }
 * }
 * ```
 */

export { BaseIndexSyncService } from "./base-index-sync.service";
export type {
  IndexSyncOptions,
  IndexSyncStats,
} from "./base-index-sync.service";
