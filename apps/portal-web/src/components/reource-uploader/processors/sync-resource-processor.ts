/**
 * 同步资源库处理器
 */

import { syncResourceAction } from "@/components/reource-uploader/action";
import type {
  FileProcessor,
  FileProcessorContext,
  FileProcessorResult,
} from "@/components/uploader/types/processors";
import { PresetLabelKey } from "@/features";

export interface SyncResourceProcessorOptions {
  labelKeys?: PresetLabelKey[];
}
/**
 * 同步资源库处理器
 * 将文件同步至资源库
 */
export class SyncResourceProcessor implements FileProcessor {
  public readonly name = "sync-resource";
  private options: SyncResourceProcessorOptions;

  constructor(options: SyncResourceProcessorOptions = {}) {
    this.options = {
      labelKeys: [],
      ...options,
    };
  }

  async process(context: FileProcessorContext): Promise<FileProcessorResult> {
    try {
      const { fileInfo, previousResults } = context;
      if (!fileInfo.url) {
        return {
          success: false,
          error: "File URL is missing in fileInfo.",
        };
      }

      // 从前面处理器的结果中获取 MD5
      const md5 = previousResults?.md5 || fileInfo.metadata?.md5;

      if (!md5) {
        return {
          success: false,
          error:
            "No MD5 found in previous processor results or file processing data.",
        };
      }

      // 安全地提取 MD5 字符串值
      let md5String: string;
      if (typeof md5 === "string") {
        md5String = md5;
      } else if (md5 && typeof md5 === "object" && "md5" in md5) {
        md5String = (md5 as { md5: string }).md5;
      } else {
        return {
          success: false,
          error: "Invalid MD5 format in processor results.",
        };
      }

      // 执行资源同步逻辑
      await syncResourceAction({
        md5Metadata: md5String,
        name: fileInfo.name,
        fileUrl: fileInfo.url,
        contentType: fileInfo.type,
        labelKeys: this.options.labelKeys,
      });

      return {
        success: true,
        data: {
          syncStatus: "success",
        },
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "资源同步失败",
        data: {
          syncStatus: "error",
        },
      };
    }
  }
}

/**
 * 创建同步资源库处理器实例
 */
export function createSyncResourceProcessor(
  options?: SyncResourceProcessorOptions,
): SyncResourceProcessor {
  return new SyncResourceProcessor(options);
}
