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
  FileProcessorResult,
} from "@/components/uploader/types/processors";

import { useFileManager } from "./use-file-manager";

export interface UseFileProcessorOptions {
  /** 处理器配置 */
  config?: FileProcessorConfig;
  /** 是否启用处理器 */
  enabled?: boolean;
  /** 文件管理器 */
  fileManager: ReturnType<typeof useFileManager>;
}

/**
 * 文件处理器 Hook
 */
export const useFileProcessor = (options: UseFileProcessorOptions) => {
  const {
    config,
    enabled = true,
    fileManager: { setProcessing, setSuccess, setError },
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
    async (
      processor: FileProcessor,
      context: FileProcessorContext,
    ): Promise<FileProcessorResult> => {
      const timeout = configRef.current?.timeout;

      if (timeout) {
        return Promise.race([
          processor.process(context),
          new Promise<FileProcessorResult>((_, reject) => {
            setTimeout(() => {
              reject(new Error(`处理器 ${processor.name} 执行超时`));
            }, timeout);
          }),
        ]);
      } else {
        return processor.process(context);
      }
    },
    [],
  );

  // 处理文件
  const processFile = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!enabled || !configRef.current) {
        return { success: true, data: {} };
      }

      const enabledProcessors = configRef.current.processors.filter(
        (p) => p.enabled !== false,
      );

      if (enabledProcessors.length === 0) {
        return { success: true, data: {} };
      }

      const context: FileProcessorContext = {
        fileInfo,
      };

      const mergedData: Record<string, unknown> = {};

      // 串行执行所有启用的处理器
      for (const processor of enabledProcessors) {
        try {
          const processorContext: FileProcessorContext = {
            ...context,
            previousResults: { ...mergedData },
          };

          const result = await executeProcessor(processor, processorContext);

          if (result.success && result.data) {
            Object.assign(mergedData, result.data);
          } else if (!result.success) {
            console.error(`Processor ${processor.name} failed:`, result.error);
            return { success: false, error: result.error || "处理失败" };
          }
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "处理器执行异常";
          console.error(`Processor ${processor.name} threw error:`, error);
          return { success: false, error: errorMessage };
        }
      }

      return { success: true, data: mergedData };
    },
    [enabled, executeProcessor],
  );

  // 执行文件处理器（集成状态管理）
  const executeFileProcessors = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!fileInfo || !enabled || !configRef.current || !setProcessing) return;

      try {
        const result = await processFile(fileInfo);
        if (result.success) {
          // 设置为成功状态，传递处理结果作为额外数据
          setSuccess?.(fileInfo.id, fileInfo.url, result.data);
        } else {
          // 处理失败
          setError?.(fileInfo.id, result.error || "处理失败");
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "处理器执行异常";
        setError?.(fileInfo.id, errorMessage);
        console.error("文件处理器执行失败:", error);
      }
    },
    [enabled, processFile, setProcessing, setSuccess, setError],
  );

  return {
    executeFileProcessors,
    hasProcessors: !!configRef.current?.processors?.some(
      (p: FileProcessor) => p.enabled !== false,
    ),
  };
};
