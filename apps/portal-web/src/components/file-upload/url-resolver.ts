import crypto from "crypto";

import { MIME_TYPE_MAP } from "./constants";

import type { UploadFile } from "./types";

/**
 * 解析选项
 */
export interface ResolveOptions {
  /** 是否下载文件以获取准确的大小和hash */
  downloadFile?: boolean;
  /** 下载超时时间（毫秒，0表示无超时） */
  downloadTimeout?: number;
  /** 下载进度回调 */
  onProgress?: (loaded: number, total: number) => void;
}

/**
 * URL 文件信息解析器
 * 负责从 URL 中解析出完整的文件信息，包括文件名、扩展名、MIME 类型等
 */
export class UrlFileInfoResolver {
  /**
   * 从 URL 解析完整的文件信息
   * @param url - 文件 URL
   * @param options - 解析选项
   * @returns 包含完整信息的 UploadFile 对象
   */
  static async resolveFromUrl(
    url: string,
    options: ResolveOptions = {},
  ): Promise<UploadFile> {
    const { downloadFile = false, downloadTimeout = 0, onProgress } = options;

    try {
      // 解析 URL，提取路径部分
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;

      // 提取文件名（路径的最后一部分）
      const segments = pathname.split("/");
      const fileName = this.extractFileName(
        segments[segments.length - 1] || "未知文件",
      );

      // 提取扩展名
      const { extension, nameWithoutExtension } = this.parseFileName(fileName);

      // 从项目配置推断 MIME 类型
      const inferredMimeType = this.inferMimeType(extension);

      // 基础文件信息
      const baseFileInfo: UploadFile = {
        name: fileName,
        nameWithoutExtension,
        url,
        mimeType: inferredMimeType,
        extension,
        size: 0,
        hash: "", // 不下载文件时返回空字符串
      };

      // 如果需要下载文件获取详细信息
      if (downloadFile) {
        try {
          const downloadedInfo = await this.downloadAndAnalyzeFile(
            url,
            downloadTimeout,
            onProgress,
          );

          // 智能选择 MIME 类型
          const finalMimeType =
            extension === "riv"
              ? MIME_TYPE_MAP.riv
              : this.selectBestMimeType(
                  downloadedInfo.mimeType,
                  inferredMimeType,
                );

          return {
            ...baseFileInfo,
            size: downloadedInfo.size,
            hash: downloadedInfo.hash,
            mimeType: finalMimeType,
          };
        } catch (downloadError) {
          console.warn(
            `Failed to download file for analysis: ${url}`,
            downloadError,
          );
          // 下载失败时返回基础信息
          return baseFileInfo;
        }
      }

      return baseFileInfo;
    } catch (error) {
      // URL 解析失败时直接抛出错误
      throw new Error(
        `无法解析URL: ${url} - ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }
  }

  /**
   * 提取并清理文件名
   */
  private static extractFileName(fileName: string): string {
    if (!fileName) {
      return "未知文件";
    }

    // 解码 URL 编码的文件名
    try {
      return decodeURIComponent(fileName);
    } catch {
      return fileName;
    }
  }

  /**
   * 解析文件名，提取扩展名和不含扩展名的文件名
   */
  private static parseFileName(fileName: string): {
    extension: string;
    nameWithoutExtension: string;
  } {
    if (!fileName || fileName === "未知文件") {
      return {
        extension: "",
        nameWithoutExtension: fileName || "未知文件",
      };
    }

    // 查找最后一个点的位置
    const lastDotIndex = fileName.lastIndexOf(".");

    if (lastDotIndex === -1 || lastDotIndex === 0) {
      // 没有扩展名或者点在开头（隐藏文件）
      return {
        extension: "",
        nameWithoutExtension: fileName,
      };
    }

    const extension = fileName.substring(lastDotIndex + 1).toLowerCase();
    const nameWithoutExtension = fileName.substring(0, lastDotIndex);

    return {
      extension,
      nameWithoutExtension,
    };
  }

  /**
   * 根据文件扩展名推断 MIME 类型
   */
  private static inferMimeType(extension: string): string {
    if (!extension) {
      return MIME_TYPE_MAP.default;
    }

    return MIME_TYPE_MAP[extension.toLowerCase()] || MIME_TYPE_MAP.default;
  }

  /**
   * 智能选择最佳的 MIME 类型
   * 优先使用从扩展名推断的类型，除非服务器返回了更准确的类型
   */
  private static selectBestMimeType(
    serverMimeType?: string,
    inferredMimeType?: string,
  ): string {
    // 如果没有服务器返回的类型，使用推断的类型
    if (!serverMimeType) {
      return inferredMimeType || MIME_TYPE_MAP.default;
    }

    // 如果服务器返回的是通用类型，优先使用推断的类型
    if (serverMimeType.includes("octet-stream")) {
      return inferredMimeType || MIME_TYPE_MAP.default;
    }

    // 如果服务器返回的类型看起来比较准确，使用服务器返回的类型
    return serverMimeType;
  }

  /**
   * 下载文件并分析其大小和hash
   */
  private static async downloadAndAnalyzeFile(
    url: string,
    timeout: number,
    onProgress?: (loaded: number, total: number) => void,
  ): Promise<{
    size: number;
    hash: string;
    mimeType?: string;
  }> {
    const controller = new AbortController();
    let timeoutId: NodeJS.Timeout | undefined;

    // 只有在设置了超时时间才创建超时定时器
    if (timeout > 0) {
      timeoutId = setTimeout(() => controller.abort(), timeout);
    }

    try {
      const response = await fetch(url, {
        signal: controller.signal,
        method: "GET",
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // 获取文件大小
      const contentLength = response.headers.get("Content-Length");
      const totalSize = contentLength ? parseInt(contentLength, 10) : 0;

      // 获取真实的 MIME 类型
      const mimeType = response.headers.get("Content-Type")?.split(";")[0];

      // 获取响应流并逐块读取以支持进度回调
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Failed to get response body reader");
      }

      const chunks: Uint8Array[] = [];
      let loaded = 0;

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) break;

          chunks.push(value);
          loaded += value.length;

          // 触发进度回调
          if (onProgress && totalSize > 0) {
            onProgress(loaded, totalSize);
          }
        }
      } finally {
        reader.releaseLock();
      }

      // 合并所有块
      const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
      const allData = new Uint8Array(totalLength);
      let offset = 0;
      for (const chunk of chunks) {
        allData.set(chunk, offset);
        offset += chunk.length;
      }

      // 计算文件的 MD5 hash
      const hash = this.calculateMD5Hash(allData);

      return {
        size: totalSize || allData.length,
        hash,
        mimeType: mimeType || undefined,
      };
    } finally {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    }
  }

  /**
   * 计算文件内容的 MD5 hash
   */
  private static calculateMD5Hash(data: Uint8Array): string {
    const hash = crypto.createHash("md5");
    hash.update(Buffer.from(data));
    return hash.digest("hex");
  }

  /**
   * 检查 URL 是否为有效的文件 URL
   * @param url - 要检查的 URL
   * @returns 是否为有效的文件 URL
   */
  static isValidFileUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);

      // 检查协议是否为 http 或 https
      if (!["http:", "https:"].includes(urlObj.protocol)) {
        return false;
      }

      // 检查是否有路径
      if (!urlObj.pathname || urlObj.pathname === "/") {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }
}
