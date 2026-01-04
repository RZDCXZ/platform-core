/**
 * 文件 MD5 计算工具
 * 支持大文件分块计算，避免内存溢出
 */

import SparkMD5 from "spark-md5";

/**
 * MD5 计算进度回调
 */
export interface Md5ProgressCallback {
  (progress: number): void;
}

/**
 * MD5 计算选项
 */
export interface Md5Options {
  /** 分块大小，默认 2MB */
  chunkSize?: number;
  /** 进度回调 */
  onProgress?: Md5ProgressCallback;
}

/**
 * MD5 计算结果
 */
export interface Md5Result {
  /** 是否成功 */
  success: boolean;
  /** MD5 值 */
  md5?: string;
  /** 错误信息 */
  error?: string;
}

/**
 * 计算文件的 MD5 值
 * 使用分块读取避免大文件内存问题
 *
 * @param file 要计算的文件
 * @param options 计算选项
 * @returns Promise<Md5Result> MD5 计算结果
 */
export const calculateFileMd5 = async (
  file: File,
  options: Md5Options = {},
): Promise<Md5Result> => {
  const { chunkSize = 2 * 1024 * 1024, onProgress } = options; // 默认 2MB 分块

  try {
    const spark = new SparkMD5.ArrayBuffer();
    const fileReader = new FileReader();
    const totalChunks = Math.ceil(file.size / chunkSize);
    let currentChunk = 0;

    return new Promise<Md5Result>((resolve) => {
      fileReader.onload = (event) => {
        const arrayBuffer = event.target?.result as ArrayBuffer;
        if (arrayBuffer) {
          spark.append(arrayBuffer);
          currentChunk++;

          // 更新进度
          const progress = Math.round((currentChunk / totalChunks) * 100);
          onProgress?.(progress);

          if (currentChunk < totalChunks) {
            // 继续读取下一块
            loadNext();
          } else {
            // 计算完成
            const md5 = spark.end();
            resolve({
              success: true,
              md5,
            });
          }
        }
      };

      fileReader.onerror = () => {
        resolve({
          success: false,
          error: "文件读取失败",
        });
      };

      const loadNext = () => {
        const start = currentChunk * chunkSize;
        const end = Math.min(start + chunkSize, file.size);
        const blob = file.slice(start, end);
        fileReader.readAsArrayBuffer(blob);
      };

      // 开始读取第一块
      loadNext();
    });
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "MD5 计算失败",
    };
  }
};

/**
 * 批量计算多个文件的 MD5 值
 *
 * @param files 文件列表
 * @param options 计算选项
 * @returns Promise<Record<string, Md5Result>> 文件名到 MD5 结果的映射
 */
export const calculateMultipleFilesMd5 = async (
  files: File[],
  options: Md5Options = {},
): Promise<Record<string, Md5Result>> => {
  const results: Record<string, Md5Result> = {};

  // 串行计算，避免并发过多造成性能问题
  for (const file of files) {
    const result = await calculateFileMd5(file, options);
    results[file.name] = result;
  }

  return results;
};

/**
 * 验证文件 MD5 值
 *
 * @param file 文件
 * @param expectedMd5 期望的 MD5 值
 * @param options 计算选项
 * @returns Promise<boolean> 是否匹配
 */
export const verifyFileMd5 = async (
  file: File,
  expectedMd5: string,
  options: Md5Options = {},
): Promise<boolean> => {
  const result = await calculateFileMd5(file, options);
  return result.success && result.md5 === expectedMd5.toLowerCase();
};

/**
 * 检查文件是否已存在（基于 MD5）
 *
 * @param file 文件
 * @param existingMd5s 已存在文件的 MD5 列表
 * @param options 计算选项
 * @returns Promise<{exists: boolean, md5?: string}> 检查结果
 */
export const checkFileExists = async (
  file: File,
  existingMd5s: string[],
  options: Md5Options = {},
): Promise<{ exists: boolean; md5?: string }> => {
  const result = await calculateFileMd5(file, options);

  if (!result.success || !result.md5) {
    return { exists: false };
  }

  const exists = existingMd5s.some(
    (md5) => md5.toLowerCase() === result.md5!.toLowerCase(),
  );

  return {
    exists,
    md5: result.md5,
  };
};
