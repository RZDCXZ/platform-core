/**
 * 文件处理器集成 Hook
 * 将处理器系统集成到上传组件中
 */

import { useCallback, useRef } from "react";

import { FileUploadStatus } from "@/components/uploader/types";
import type { UploadFileInfo } from "@/components/uploader/types";
import type {
  FileProcessor,
  FileProcessorConfig,
  FileProcessorContext,
  FileProcessorResult
} from "@/components/uploader/types/processors";

export interface UseFileProcessorOptions {
  /** 处理器配置 */
  config?: FileProcessorConfig;
  /** 是否启用处理器 */
  enabled?: boolean;
  /** 文件状态更新回调 */
  updateFileStatus?: (fileId: string, updates: Partial<UploadFileInfo>) => void;
  /** 完成回调触发函数 */
  triggerCompletionCallbacks?: (fileInfo: UploadFileInfo) => void;
}

/**
 * 文件处理器 Hook
 */
export const useFileProcessor = (options: UseFileProcessorOptions = {}) => {
  const {
    config,
    enabled = true,
    updateFileStatus,
    triggerCompletionCallbacks
  } = options;

  // 存储处理器配置的引用
  const configRef = useRef<FileProcessorConfig | null>(null);

  // 更新配置
  if (config && config !== configRef.current) {
    configRef.current = { ...config };
  }

  /**
   * 执行单个处理器（带超时）
   */
  const executeProcessor = useCallback(
    async (processor: FileProcessor, context: FileProcessorContext): Promise<FileProcessorResult> => {
      const timeout = configRef.current?.timeout;

      if (timeout) {
        return Promise.race([
          processor.process(context),
          new Promise<FileProcessorResult>((_, reject) => {
            setTimeout(() => {
              reject(new Error(`处理器 ${processor.name} 执行超时`));
            }, timeout);
          })
        ]);
      } else {
        return processor.process(context);
      }
    },
    []
  );

  // 处理文件
  const processFile = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!enabled || !configRef.current) {
        return { success: true, data: {} };
      }

      const enabledProcessors = configRef.current.processors.filter(p => p.enabled !== false);

      if (enabledProcessors.length === 0) {
        return { success: true, data: {} };
      }

      const context: FileProcessorContext = {
        fileInfo,
        onProgress: (progressInfo) => {
          // 内部处理进度更新
          if (updateFileStatus) {
            updateFileStatus(fileInfo.id, {
              processing: {
                ...fileInfo.processing,
                progress: Math.round(progressInfo.progress),
                currentProcessor: progressInfo.processor,
                message: progressInfo.message || `${progressInfo.processor} 处理中...`,
              },
              metadata: {
                ...fileInfo.metadata,
                [`${progressInfo.processor}Progress`]: progressInfo.progress / 100 // 归一化为 0-1 形式
              }
            });
          }
        }
      };

      const mergedData: Record<string, unknown> = {};

      // 串行执行所有启用的处理器
      for (const processor of enabledProcessors) {
        try {
          const processorContext: FileProcessorContext = {
            ...context,
            previousResults: { ...mergedData }
          };

          const result = await executeProcessor(processor, processorContext);

          if (result.success && result.data) {
            Object.assign(mergedData, result.data);
          } else if (!result.success) {
            console.error(`Processor ${processor.name} failed:`, result.error);
            return { success: false, error: result.error || "处理失败" };
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "处理器执行异常";
          console.error(`Processor ${processor.name} threw error:`, error);
          return { success: false, error: errorMessage };
        }
      }

      return { success: true, data: mergedData };
    },
    [enabled, executeProcessor, updateFileStatus]
  );

  // 执行文件处理器（集成状态管理）
  const executeFileProcessors = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!fileInfo || !enabled || !configRef.current || !updateFileStatus) return;

      // 开始处理
      updateFileStatus(fileInfo.id, {
        status: FileUploadStatus.PROCESSING,
        processing: {
          ...fileInfo.processing,
          status: "processing" as const,
          message: "开始处理文件...",
          progress: 0
        }
      });

      try {
        const result = await processFile(fileInfo);

        if (result.success) {
          // 处理成功
          const updatedFileInfo = {
            ...fileInfo,
            status: FileUploadStatus.SUCCESS,
            processing: {
              ...fileInfo.processing,
              data: result.data,
              status: "completed" as const,
              message: "处理完成",
              progress: 100,
            }
          };

          updateFileStatus(fileInfo.id, {
            status: FileUploadStatus.SUCCESS,
            processing: updatedFileInfo.processing
          });

          triggerCompletionCallbacks?.(updatedFileInfo);
        } else {
          // 处理失败
          updateFileStatus(fileInfo.id, {
            status: FileUploadStatus.ERROR,
            processing: {
              ...fileInfo.processing,
              status: "error" as const,
              message: result.error || "处理失败",
            },
            error: result.error || "处理失败"
          });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "处理器执行异常";
        updateFileStatus(fileInfo.id, {
          status: FileUploadStatus.ERROR,
          processing: {
            ...fileInfo.processing,
            status: "error" as const,
            message: errorMessage,
          },
          error: errorMessage
        });
        console.error("文件处理器执行失败:", error);
      }
    },
    [enabled, processFile, updateFileStatus, triggerCompletionCallbacks]
  );

  return {
    executeFileProcessors,
    hasProcessors: !!configRef.current?.processors?.some((p: FileProcessor) => p.enabled !== false)
  };
};
