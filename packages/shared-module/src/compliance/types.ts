/**
 * 内容类型枚举
 */
export enum ContentType {
  TEXT = "text",
  IMAGE = "image",
}

/**
 * 检查状态枚举
 */
export enum ComplianceStatus {
  PENDING = "pending",
  PASS = "pass",
  REJECT = "reject",
  ERROR = "error",
}

/**
 * 带有实际值的字段信息（用于实际检查）
 */
export interface ContentFieldWithValue {
  /** 字段名 */
  fieldName: string;
  /** 内容类型 */
  contentType: ContentType;
  /** bizType */
  bizType: string;
  /** 字段值 */
  value: string;
}

/**
 * 内容合规检查任务数据
 */
export interface ComplianceCheckTask {
  /** 资源ID */
  resourceId: string;
  /** 需要检查的字段名列表 */
  fields: string[];
}

/**
 * 批量合规检查任务数据（用于队列）
 */
export interface BatchComplianceCheckData {
  /** 窗口ID */
  windowId: string;
  /** 任务列表 */
  tasks: ComplianceCheckTask[];
}

/**
 * 检查结果
 */
export interface ComplianceCheckResult {
  /** 资源ID */
  resourceId: string;
  /** 字段检查结果 */
  fieldResults: FieldCheckResult[];
  /** 总体状态 */
  overallStatus: ComplianceStatus;
  /** 检查时间 */
  checkedAt: number;
  /** 错误信息（如果有） */
  error?: string;
}

/**
 * 字段检查结果
 */
export interface FieldCheckResult {
  /** 字段名 */
  fieldName: string;
  /** 检查状态 */
  status: ComplianceStatus;
  /** 检查详情 */
  details?: any;
}

/**
 * 内容合规检查服务接口
 */
export interface IComplianceCheckService {
  /**
   * 检查文本内容
   */
  checkTextContent(text: string): Promise<FieldCheckResult>;

  /**
   * 检查图片内容
   */
  checkImageContent(imageUrl: string): Promise<FieldCheckResult>;
}

/**
 * 窗口聚合配置接口
 */
export interface WindowAggregatorConfig {
  /** 合规检查是否启用 */
  enabled?: boolean;
  /** 窗口内任务数量上限，达到后立即触发 */
  maxTasks: number;
  /** 窗口存在时间上限（毫秒），超时后触发 */
  maxWindowTime: number;
  /** Redis 键前缀 */
  redisKeyPrefix: string;
}

/**
 * 任务窗口接口
 */
export interface TaskWindow<T> {
  /** 窗口ID */
  windowId: string;
  /** 窗口中的任务列表 */
  tasks: Map<string, T>;
  /** 窗口创建时间 */
  createdAt: number;
  /** 定时器ID，用于时间触发 */
  timerId?: NodeJS.Timeout;
}

/**
 * 字段配置接口
 */
export interface FieldConfig {
  /** 内容类型 */
  contentType: ContentType;
  /** 默认内容 */
  defaultContent: string;
  /** bizType */
  bizType: string;
}

/**
 * 合规服务配置接口
 */
export interface BaseComplianceServiceConfig {
  /** 合规检查是否启用 */
  enabled?: boolean;
  /** 开启调试模式 */
  debug?: boolean;
  /** 服务名称 */
  serviceName: string;
  /** 字段配置映射 */
  fieldConfigs: Record<string, FieldConfig>;
  /** 窗口配置 */
  windowConfig: {
    /** 窗口内任务数量上限 */
    maxTasks: number;
    /** 窗口存在时间上限（毫秒） */
    maxWindowTime: number;
    /** Redis 键前缀 */
    redisKeyPrefix: string;
    /** 窗口键 */
    windowKey: string;
  };
  /** 结果记录器配置（可选） */
  resultRecorderConfig?: Omit<ResultRecorderConfig, "serviceName" | "debug">;
  /** 内容检查器配置 */
  contentCheckerConfig: Omit<ContentCheckerConfig, "serviceName" | "debug" >;
}

/**
 * 批处理结果汇总接口
 */
export interface BatchResult {
  /** 批处理唯一ID */
  batchId: string;
  /** 服务名称 */
  serviceName: string;
  /** 总任务数 */
  totalTasks: number;
  /** 成功任务数 */
  successfulTasks: number;
  /** 失败任务数 */
  failedTasks: number;
  /** 成功率 */
  successRate: string;
  /** 失败率 */
  failureRate: string;
  /** 资源状态分布 */
  resourceStatusDistribution: Record<string, number>;
  /** 字段级统计 */
  fieldLevelStats: {
    /** 总字段数 */
    totalFields: number;
    /** 按状态分组的字段统计 */
    fieldsByStatus: Record<string, number>;
  };
  /** 错误汇总 */
  errorSummary: {
    /** 总错误数 */
    totalErrors: number;
    /** 错误类型统计 */
    errorTypes: Record<string, number> | null;
  };
  /** 所有单个检查结果 */
  individualResults: ComplianceCheckResult[];
  /** 完成时间 */
  completedAt: string;
}

/**
 * 合规检查结果记录器配置
 */
export interface ResultRecorderConfig {
  /** 服务名称，用于日志标识 */
  serviceName: string;
  /** 自定义批处理结果存储函数 */
  batchStoreFunction?: (batchResult: BatchResult) => Promise<void>;
  /** 启用调试输出 */
  debug?: boolean;
  /** MinIO 配置，用于默认存储 */
  minioConfig?: {
    endpoint: string;
    accessKeyId: string;
    accessKeySecret: string;
    bucket: string;
    region: string;
    forcePathStyle?: boolean;
    requestTimeout?: number;
    maxSockets?: number;
    domain?: string;
    prefix?: string;
  };
}

/**
 * 内容检查配置
 */
export interface ContentCheckerConfig {
  /** 服务名称 */
  serviceName: string;
  /** 启用调试输出 */
  debug?: boolean;
  /** 火山云 App ID */
  appId: string;
  /** 火山云 Account ID */
  accountId: string;
  /** 火山云 Access Key Id */
  accessKeyId: string;
  /** 火山云 Access Key Secret */
  accessSecretKey: string;
  /** 是否使用 Mock 模式 (用于开发和测试) */
  useMock?: boolean;
  /** Mock 请求延迟时间 (毫秒) */
  mockDelay?: number;
}
