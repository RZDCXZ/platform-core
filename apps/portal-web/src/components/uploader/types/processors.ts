/**
 * 文件处理器相关类型定义
 */

import type { UploadFileInfo } from "./base";

/**
 * 文件处理器进度信息
 */
export interface FileProcessorProgress {
  /** 处理器名称 */
  processor: string;
  /** 进度（0-1） */
  progress: number;
  /** 进度消息 */
  message?: string;
}

/**
 * 文件处理器上下文
 */
export interface FileProcessorContext {
  /** 文件信息 */
  fileInfo: UploadFileInfo;
  /** 前面处理器的累积结果数据 */
  previousResults?: Record<string, unknown>;
  /** 进度回调 */
  onProgress?: (progress: FileProcessorProgress) => void;
}

/**
 * 文件处理器结果
 */
export interface FileProcessorResult {
  /** 是否处理成功 */
  success: boolean;
  /** 错误信息（如果失败） */
  error?: string;
  /** 处理结果数据（可选） */
  data?: Record<string, unknown>;
}

/**
 * 文件处理器接口
 */
export interface FileProcessor {
  /** 处理器名称 */
  name: string;
  /** 是否启用此处理器 */
  enabled?: boolean;
  /** 处理函数 */
  process: (context: FileProcessorContext) => Promise<FileProcessorResult>;
}

/**
 * 文件处理器配置
 */
export interface FileProcessorConfig {
  /** 处理器列表 */
  processors: FileProcessor[];
  /** 是否并行处理（默认为 false，串行执行） */
  parallel?: boolean;
  /** 处理器超时时间（毫秒） */
  timeout?: number;
}

/**
 * 内置MD5处理器选项
 */
export interface Md5ProcessorOptions {
  /** 分块大小 */
  chunkSize?: number;
  /** 进度回调 */
  onProgress?: (progress: number) => void;
}
