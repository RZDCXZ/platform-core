/**
 * 文件格式化工具
 *
 * 提供文件大小格式化、预览生成、URL解析等通用文件处理功能。
 */

import { FileUploadStatus, type UploadFileInfo, type InitialFileInfo } from "@/components/uploader/types";

import { getFileExtension, getMimeTypeFromFilename } from "./types";

/**
 * 文件大小格式化
 * @param bytes 文件大小 (字节)
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

/**
 * 生成文件预览 URL
 * @param file 文件对象
 * @returns Promise<string> 预览 URL
 */
export function generateFilePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // 只为图片文件生成预览
    if (!file.type.startsWith("image/")) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      resolve(e.target?.result as string || "");
    };
    reader.onerror = () => {
      reject(new Error("Failed to generate preview"));
    };
    reader.readAsDataURL(file);
  });
}

/**
 * 从 URL 提取文件名
 * @param url 文件 URL
 * @returns 提取的文件名
 */
export function getFileNameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const filename = pathname.split("/").pop() || "";
    return decodeURIComponent(filename) || `file-${Date.now()}`;
  } catch {
    // 如果 URL 解析失败，尝试从路径提取
    const parts = url.split("/");
    return parts[parts.length - 1] || `file-${Date.now()}`;
  }
}

/**
 * 将初始文件信息转换为上传文件信息
 * @param fileData 文件数据，可以是字符串URL或初始文件信息对象
 * @param idPrefix 文件ID前缀，用于生成唯一ID
 * @param index 文件索引，用于生成唯一ID
 * @returns 转换后的上传文件信息
 */
export function convertToUploadFileInfo(
  fileData: string | InitialFileInfo,
  idPrefix: string = "converted",
  index?: number
): UploadFileInfo {
  // 处理字符串 URL 或文件信息对象
  const fileInfo = typeof fileData === "string" ? { url: fileData } : fileData;

  const fileName =
    fileInfo.name ||
    getFileNameFromUrl(fileInfo.url) ||
    "未命名文件";

  const fileId = fileInfo.id ||
    `${idPrefix}-${index !== undefined ? index : Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  return {
    id: fileId,
    name: fileName,
    nameWithoutExtension: fileName.replace(/\.[^/.]+$/, ""),
    extension: getFileExtension(fileName),
    size: fileInfo.size || 0,
    type: fileInfo.type || getMimeTypeFromFilename(fileName),
    status: FileUploadStatus.SUCCESS,
    progress: 100,
    file: null, // 通过URL添加的文件没有原始 File 对象
    previewUrl: fileInfo.previewUrl || fileInfo.url,
    url: fileInfo.url,
  };
}

