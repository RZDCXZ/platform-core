// 内容合规检查公共模块导出

// 接口和类型
export {
  ContentType,
  ComplianceStatus,
} from "./types";

export type {
  ContentFieldWithValue,
  ComplianceCheckTask,
  ComplianceCheckResult,
  FieldCheckResult,
  IComplianceCheckService,
  WindowAggregatorConfig,
  TaskWindow,
  FieldConfig,
  BaseComplianceServiceConfig,
  BatchResult,
  ResultRecorderConfig,
} from "./types";

// 工具类
export { WindowAggregator } from "./window-aggregator";
export { ComplianceUtils } from "./utils";
export { ContentChecker } from "./content-checker";
export { ComplianceResultRecorder } from "./result-recorder";

// 基础服务
export { BaseComplianceService } from "./base-compliance.service";
