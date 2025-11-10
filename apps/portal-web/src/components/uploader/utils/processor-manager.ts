/**
 * 文件处理器管理器
 * 负责管理和执行文件处理器
 */

import type {
  FileProcessor,
  FileProcessorConfig,
  FileProcessorContext,
  FileProcessorResult
} from "@/components/uploader/types/processors";

/**
 * 文件处理器执行结果
 */
export interface ProcessorExecutionResult {
  /** 是否全部成功 */
  success: boolean;
  /** 错误信息 */
  error?: string;
  /** 各个处理器的结果 */
  results: Array<{
    processor: string;
    success: boolean;
    error?: string;
    data?: Record<string, unknown>;
  }>;
  /** 合并后的数据 */
  data: Record<string, unknown>;
}

/**
 * 文件处理器管理器
 */
export class FileProcessorManager {
  private config: FileProcessorConfig;

  constructor(config: FileProcessorConfig) {
    this.config = config;
  }

  /**
   * 执行所有启用的处理器（强制串行执行）
   */
  async execute(context: FileProcessorContext): Promise<ProcessorExecutionResult> {
    const enabledProcessors = this.config.processors.filter(p => p.enabled !== false);

    if (enabledProcessors.length === 0) {
      return {
        success: true,
        results: [],
        data: {}
      };
    }

    const results: ProcessorExecutionResult["results"] = [];
    const mergedData: Record<string, unknown> = {};

    try {
      // 强制串行执行，后面的处理器可以使用前面处理器的结果
      for (const processor of enabledProcessors) {
        try {
          // 创建包含前面处理器结果的上下文
          const processorContext: FileProcessorContext = {
            ...context,
            previousResults: { ...mergedData } // 传递前面处理器的累积结果
          };

          const result = await this.executeProcessor(processor, processorContext);

          results.push({
            processor: processor.name,
            success: result.success,
            error: result.error,
            data: result.data
          });

          if (result.success && result.data) {
            // 将当前处理器的结果合并到累积结果中
            Object.assign(mergedData, result.data);
          }

          // 如果处理器失败，记录错误但继续执行后续处理器
          if (!result.success) {
            console.error(`Processor ${processor.name} failed:`, result.error);
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : "处理器执行异常";
          results.push({
            processor: processor.name,
            success: false,
            error: errorMessage
          });
          console.error(`Processor ${processor.name} threw error:`, error);
        }
      }

      // 检查是否有失败的处理器
      const hasFailures = results.some(r => !r.success);
      const firstError = results.find(r => !r.success)?.error;

      return {
        success: !hasFailures,
        error: hasFailures ? firstError : undefined,
        results,
        data: mergedData
      };

    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "处理器执行出错",
        results,
        data: mergedData
      };
    }
  }

  /**
   * 执行单个处理器（带超时）
   */
  private async executeProcessor(
    processor: FileProcessor,
    context: FileProcessorContext
  ): Promise<FileProcessorResult> {
    if (this.config.timeout) {
      return Promise.race([
        processor.process(context),
        new Promise<FileProcessorResult>((_, reject) => {
          setTimeout(() => {
            reject(new Error(`处理器 ${processor.name} 执行超时`));
          }, this.config.timeout);
        })
      ]);
    } else {
      return processor.process(context);
    }
  }

  /**
   * 添加处理器
   */
  addProcessor(processor: FileProcessor): void {
    this.config.processors.push(processor);
  }

  /**
   * 移除处理器
   */
  removeProcessor(name: string): void {
    this.config.processors = this.config.processors.filter(p => p.name !== name);
  }

  /**
   * 启用/禁用处理器
   */
  setProcessorEnabled(name: string, enabled: boolean): void {
    const processor = this.config.processors.find(p => p.name === name);
    if (processor) {
      processor.enabled = enabled;
    }
  }

  /**
   * 获取所有处理器
   */
  getProcessors(): FileProcessor[] {
    return [...this.config.processors];
  }

  /**
   * 获取启用的处理器
   */
  getEnabledProcessors(): FileProcessor[] {
    return this.config.processors.filter(p => p.enabled !== false);
  }
}
