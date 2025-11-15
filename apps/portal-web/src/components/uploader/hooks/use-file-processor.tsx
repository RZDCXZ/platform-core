/**
 * 文件处理器集成 Hook
 * 将处理器系统集成到上传组件中
 */

import { useCallback, useRef } from "react";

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

  // 文件状态管理方法 - 来自 useFileStatus
  /** 设置文件为处理中状态 */
  setProcessing?: (fileId: string, message?: string, progress?: number) => void;
  /** 设置文件为成功状态 */
  setSuccess?: (
    fileId: string,
    url?: string,
    additionalData?: Record<string, unknown>,
    shouldCallback?: boolean
  ) => void;
  /** 设置文件为错误状态 */
  setError?: (fileId: string, error: string) => void;
  /** 更新文件信息（用于处理进度等细节更新） */
  updateFile?: (fileId: string, updates: Partial<UploadFileInfo>) => void;
}

/**
 * 文件处理器 Hook
 */
export const useFileProcessor = (options: UseFileProcessorOptions = {}) => {
  const {
    config,
    enabled = true,
    setProcessing,
    setSuccess,
    setError,
    updateFile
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
          if (updateFile) {
            updateFile(fileInfo.id, {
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
    [enabled, executeProcessor, updateFile]
  );

  // 执行文件处理器（集成状态管理）
  const executeFileProcessors = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!fileInfo || !enabled || !configRef.current || !setProcessing) return;

      // 开始处理
      setProcessing(fileInfo.id, "开始处理文件...", 0);

      try {
        const result = await processFile(fileInfo);
        if (result.success) {
          // 处理成功 - 更新处理状态信息
          if (updateFile) {
            updateFile(fileInfo.id, {
              processing: {
                ...fileInfo.processing,
                data: result.data,
                status: "completed" as const,
                message: "处理完成",
                progress: 100,
              }
            });
          }
          // 设置为成功状态，传递处理结果作为额外数据
          setSuccess?.(fileInfo.id, fileInfo.url, result.data, true);
        } else {
          // 处理失败
          setError?.(fileInfo.id, result.error || "处理失败");
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "处理器执行异常";
        setError?.(fileInfo.id, errorMessage);
        console.error("文件处理器执行失败:", error);
      }
    },
    [enabled, processFile, setProcessing, setSuccess, setError, updateFile]
  );

  return {
    executeFileProcessors,
    hasProcessors: !!configRef.current?.processors?.some((p: FileProcessor) => p.enabled !== false)
  };
};
