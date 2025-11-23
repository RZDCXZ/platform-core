/**
 * TUS 上传客户端
 *
 * 这是一个独立的 TUS 上传客户端，具备以下特性：
 * 1. 支持 Uploader 组件的 processor 机制
 * 2. 与 Uploader 组件完全分离，可独立使用
 * 3. 默认使用与 Uploader 相同的上传地址
 * 4. 基于 tus-js-client 实现断点续传
 */

import * as tus from "tus-js-client";

import { FileUploadStatus, type UploadFileInfo } from "./types/base";

import type {
  FileProcessor,
  FileProcessorConfig,
  FileProcessorContext,
  FileProcessorResult,
} from "./types/processors";

/**
 * 从 File 对象创建 UploadFileInfo
 */
function createUploadFileInfoFromFile(file: File): UploadFileInfo {
  const fileName = file.name;
  const fileExtension = fileName.substring(fileName.lastIndexOf(".") + 1);
  const fileNameWithoutExtension = fileName.substring(
    0,
    fileName.lastIndexOf("."),
  );
  return {
    id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    file,
    name: fileName,
    nameWithoutExtension: fileNameWithoutExtension || fileName,
    extension: fileExtension,
    size: file.size,
    type: file.type,
    status: FileUploadStatus.PENDING,
    progress: 0,
  };
}

/**
 * TUS 上传配置选项
 */
export interface TusUploadOptions {
  /** 上传服务器 URL，默认为 "/api/tus-upload-v2" */
  uploadUrl?: string;
  /** 上传目录 */
  uploadDir?: string;
  /** 自定义请求头 */
  headers?: Record<string, string>;
  /** 每次上传的分片大小（字节），默认为 5MB */
  chunkSize?: number;
  /** 是否启用断点续传，默认为 true */
  resumable?: boolean;
  /** 文件处理器配置 */
  processorConfig?: FileProcessorConfig;
  /** 上传成功回调 */
  onSuccess?: (fileInfo: UploadFileInfo) => void;
  /** 自定义元数据 */
  metadata?: Record<string, string>;
}

/**
 * TUS 上传结果
 */
export interface TusUploadResult {
  /** 是否上传成功 */
  success: boolean;
  /** 错误信息（如果失败） */
  error?: string;
  /** 文件信息 */
  fileInfo: UploadFileInfo;
}

/**
 * TUS 上传客户端类
 */
export class TusUploadClient {
  private options: Required<
    Omit<TusUploadOptions, "processorConfig" | "onSuccess" | "metadata">
  > & {
    processorConfig?: FileProcessorConfig;
    onSuccess?: (fileInfo: UploadFileInfo) => void;
    metadata?: Record<string, string>;
  };
  private uploads: Map<string, tus.Upload> = new Map();

  constructor(options: TusUploadOptions = {}) {
    this.options = {
      uploadUrl: "/api/tus-upload-v2",
      uploadDir: "",
      headers: {},
      chunkSize: 5 * 1024 * 1024, // 5MB
      resumable: true,
      ...options,
    };
  }

  /**
   * 上传单个文件
   */
  async uploadFile(file: File): Promise<TusUploadResult> {
    const fileInfo = createUploadFileInfoFromFile(file);

    try {
      // 第一步：执行 TUS 上传
      const uploadUrl = await this.performTusUpload(file, fileInfo);

      // 第二步：更新文件信息，包含上传结果
      const uploadedFileInfo: UploadFileInfo = {
        ...fileInfo,
        status: FileUploadStatus.SUCCESS,
        url: uploadUrl,
        progress: 100,
      };

      // 第三步：运行文件处理器（串行处理）
      if (this.options.processorConfig?.processors?.length) {
        await this.runProcessors(uploadedFileInfo);
      }

      // 第四步：调用成功回调
      if (this.options.onSuccess) {
        this.options.onSuccess(uploadedFileInfo);
      }

      return {
        success: true,
        fileInfo: uploadedFileInfo,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "上传失败";

      return {
        success: false,
        error: errorMessage,
        fileInfo: { ...fileInfo, status: FileUploadStatus.ERROR },
      };
    }
  }

  /**
   * 运行文件处理器（串行处理）
   */
  private async runProcessors(fileInfo: UploadFileInfo): Promise<void> {
    const { processors } = this.options.processorConfig!;

    // 确保 metadata 存在
    if (!fileInfo.metadata) {
      fileInfo.metadata = {};
    }

    // 串行执行处理器
    for (const processor of processors) {
      if (processor.enabled === false) continue;

      const context: FileProcessorContext = {
        fileInfo,
        previousResults: fileInfo.metadata,
      };

      const result = await this.runSingleProcessor(processor, context);
      if (result.success && result.data) {
        // 将处理器结果合并到 fileInfo.metadata 中
        Object.assign(fileInfo.metadata, result.data);
      } else if (!result.success) {
        throw new Error(`处理器 ${processor.name} 执行失败: ${result.error}`);
      }
    }
  }

  /**
   * 运行单个处理器
   */
  private async runSingleProcessor(
    processor: FileProcessor,
    context: FileProcessorContext,
  ): Promise<FileProcessorResult> {
    const { timeout } = this.options.processorConfig || {};

    if (timeout) {
      return Promise.race([
        processor.process(context),
        new Promise<FileProcessorResult>((_, reject) => {
          setTimeout(() => {
            reject(new Error(`处理器 ${processor.name} 执行超时`));
          }, timeout);
        }),
      ]);
    }

    return processor.process(context);
  }

  /**
   * 执行 TUS 上传
   */
  private async performTusUpload(
    file: File,
    fileInfo: UploadFileInfo,
  ): Promise<string> {
    return new Promise((resolve, reject) => {
      // 准备元数据
      const metadata = {
        filename: file.name,
        filetype: file.type,
        dir: this.options.uploadDir,
        ...this.options.metadata,
      };

      // 创建 TUS 上传实例
      const upload = new tus.Upload(file, {
        endpoint: this.options.uploadUrl,
        metadata,
        headers: this.options.headers,
        chunkSize: this.options.chunkSize,
        retryDelays: [0, 3000, 5000, 10000, 20000],
        removeFingerprintOnSuccess: true,

        onError: (error) => {
          this.uploads.delete(fileInfo.id);
          console.error("TUS 上传出错:", error);
          reject(new Error(`TUS 上传失败: ${error.message}`));
        },

        onSuccess: (payload?: tus.OnSuccessPayload) => {
          this.uploads.delete(fileInfo.id);
          const body = payload?.lastResponse?.getBody();
          const data = body ? JSON.parse(body) : null;
          if (data && data.url) {
            resolve(data.url);
          } else {
            reject(new Error("上传成功但未返回文件 URL"));
          }
        },
      });

      // 存储上传实例以便取消
      this.uploads.set(fileInfo.id, upload);

      // 开始上传
      upload.start();
    });
  }
}

/**
 * 创建 TUS 上传客户端实例
 */
export function createTusUploadClient(
  options?: TusUploadOptions,
): TusUploadClient {
  return new TusUploadClient(options);
}

/**
 * 便捷函数：上传单个文件
 */
export async function uploadFileWithTus(
  file: File,
  options?: TusUploadOptions,
): Promise<TusUploadResult> {
  const client = createTusUploadClient(options);
  return client.uploadFile(file);
}
