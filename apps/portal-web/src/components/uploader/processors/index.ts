/**
 * 文件处理器系统统一导出
 */

// 类型定义
export type {
  FileProcessor,
  FileProcessorConfig,
  FileProcessorContext,
  FileProcessorResult,
  FileProcessorProgress,
  Md5ProcessorOptions
} from "@/components/uploader/types/processors";

// 核心管理器
export { FileProcessorManager } from "@/components/uploader/utils/processor-manager";
export type { ProcessorExecutionResult } from "@/components/uploader/utils/processor-manager";

// Hook
export { useFileProcessor } from "@/components/uploader/hooks/use-file-processor";
export type { UseFileProcessorOptions } from "@/components/uploader/hooks/use-file-processor";

// 主要文件管理 Hook（已集成处理器功能）
export { useFileManagement } from "@/components/uploader/hooks/use-file-management";

// 内置处理器
export { Md5Processor, createMd5Processor } from "./md5-processor";
