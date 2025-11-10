/**
 * 文件处理器集成 Hook
 * 将处理器系统集成到上传组件中
 */

import { useCallback, useRef } from "react";

import type { UploadFileInfo } from "@/components/uploader/types";
import type {
  FileProcessor,
  FileProcessorConfig,
  FileProcessorContext
} from "@/components/uploader/types/processors";
import { FileProcessorManager } from "@/components/uploader/utils/processor-manager";

export interface UseFileProcessorOptions {
  /** 处理器配置 */
  config?: FileProcessorConfig;
  /** 是否启用处理器 */
  enabled?: boolean;
  /** 处理完成回调 */
  onProcessed?: (fileInfo: UploadFileInfo, data: Record<string, unknown>) => void;
  /** 处理失败回调 */
  onProcessFailed?: (fileInfo: UploadFileInfo, error: string) => void;
  /** 处理进度回调 */
  onProgress?: (fileInfo: UploadFileInfo, processor: string, progress: number, message?: string) => void;
}

/**
 * 文件处理器 Hook
 */
export const useFileProcessor = (options: UseFileProcessorOptions = {}) => {
  const { config, enabled = true, onProcessed, onProcessFailed, onProgress } = options;

  // 创建处理器管理器
  const managerRef = useRef<FileProcessorManager | null>(null);

  // 获取或创建管理器
  const getManager = useCallback(() => {
    if (!managerRef.current && config) {
      managerRef.current = new FileProcessorManager(config);
    }
    return managerRef.current;
  }, [config]);

  // 处理文件
  const processFile = useCallback(
    async (fileInfo: UploadFileInfo) => {
      if (!enabled || !config) {
        return { success: true, data: {} };
      }

      const manager = getManager();
      if (!manager) {
        return { success: true, data: {} };
      }

      const context: FileProcessorContext = {
        fileInfo,
        onProgress: (progressInfo) => {
          onProgress?.(fileInfo, progressInfo.processor, progressInfo.progress, progressInfo.message);
        }
      };

      try {
        const result = await manager.execute(context);

        if (result.success) {
          onProcessed?.(fileInfo, result.data);
          return { success: true, data: result.data };
        } else {
          onProcessFailed?.(fileInfo, result.error || "处理失败");
          return { success: false, error: result.error };
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "处理器执行异常";
        onProcessFailed?.(fileInfo, errorMessage);
        return { success: false, error: errorMessage };
      }
    },
    [enabled, config, getManager, onProcessed, onProcessFailed, onProgress]
  );

  // 添加处理器
  const addProcessor = useCallback(
    (processor: FileProcessor) => {
      const manager = getManager();
      manager?.addProcessor(processor);
    },
    [getManager]
  );

  // 移除处理器
  const removeProcessor = useCallback(
    (name: string) => {
      const manager = getManager();
      manager?.removeProcessor(name);
    },
    [getManager]
  );

  // 启用/禁用处理器
  const setProcessorEnabled = useCallback(
    (name: string, processorEnabled: boolean) => {
      const manager = getManager();
      manager?.setProcessorEnabled(name, processorEnabled);
    },
    [getManager]
  );

  // 获取处理器列表
  const getProcessors = useCallback(() => {
    const manager = getManager();
    return manager?.getProcessors() || [];
  }, [getManager]);

  // 获取启用的处理器
  const getEnabledProcessors = useCallback(() => {
    const manager = getManager();
    return manager?.getEnabledProcessors() || [];
  }, [getManager]);

  return {
    processFile,
    addProcessor,
    removeProcessor,
    setProcessorEnabled,
    getProcessors,
    getEnabledProcessors,
    isEnabled: enabled && !!config,
    hasProcessors: getEnabledProcessors().length > 0
  };
};
