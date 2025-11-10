/**
 * 内置 MD5 处理器
 */

import type {
  FileProcessor,
  FileProcessorContext,
  FileProcessorResult,
  Md5ProcessorOptions
} from "@/components/uploader/types/processors";
import { calculateFileMd5 } from "@/components/uploader/utils/md5";

/**
 * MD5 处理器
 * 计算文件的 MD5 值
 */
export class Md5Processor implements FileProcessor {
  public readonly name = "md5";
  private options: Md5ProcessorOptions;

  constructor(options: Md5ProcessorOptions = {}) {
    this.options = {
      chunkSize: 2 * 1024 * 1024, // 2MB
      onProgress: () => {},
      ...options
    };
  }

  async process(context: FileProcessorContext): Promise<FileProcessorResult> {
    try {
      const { fileInfo } = context;
      if (!fileInfo.file) {
        return {
          success: false,
          error: "文件不存在",
          data: {
            md5Status: "error"
          }
        };
      }

      const md5 = await calculateFileMd5(fileInfo.file, {
        chunkSize: this.options.chunkSize,
        onProgress: (progress: number) => {
          // 调用用户提供的进度回调
          if (this.options.onProgress) {
            this.options.onProgress(progress);
          }

          // 调用上下文的进度回调
          if (context.onProgress) {
            context.onProgress({
              processor: this.name,
              progress,
              message: `正在计算 MD5... ${Math.round(progress * 100)}%`
            });
          }
        }
      });

      return {
        success: true,
        data: {
          md5,
          md5Status: "success"
        }
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "MD5 计算失败",
        data: {
          md5Status: "error"
        }
      };
    }
  }
}

/**
 * 创建 MD5 处理器实例
 */
export function createMd5Processor(options?: Md5ProcessorOptions): Md5Processor {
  return new Md5Processor(options);
}
