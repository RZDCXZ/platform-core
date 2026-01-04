/**
 * 文件格式化工具
 *
 * 提供文件大小格式化、预览生成、URL解析等通用文件处理功能。
 */

import {
  FileUploadStatus,
  type UploadFileInfo,
  type InitialFileInfo,
} from "@/components/uploader/types";
import { getFileNameFromUrl } from "@/lib/file/format";
import { getFileExtension, getMimeTypeFromFilename } from "@/lib/file/types";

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
  index?: number,
): UploadFileInfo {
  // 处理字符串 URL 或文件信息对象
  const fileInfo = typeof fileData === "string" ? { url: fileData } : fileData;

  const fileName =
    fileInfo.name || getFileNameFromUrl(fileInfo.url) || "未命名文件";

  const fileId =
    fileInfo.id ||
    `${idPrefix}-${index !== undefined ? index : Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // 从 URL 本身推断文件类型，而不是用户输入的文件名
  const urlBasedFileName = getFileNameFromUrl(fileInfo.url);
  const inferredType = getMimeTypeFromFilename(urlBasedFileName);

  return {
    id: fileId,
    name: fileName,
    nameWithoutExtension:
      fileInfo.nameWithoutExtension || fileName.replace(/\.[^/.]+$/, ""),
    extension: fileInfo.extension || getFileExtension(urlBasedFileName), // 从URL推断扩展名
    size: fileInfo.size || 0,
    type: fileInfo.type || inferredType, // 从URL推断MIME类型
    status: FileUploadStatus.SUCCESS,
    progress: 100,
    file: null, // 通过URL添加的文件没有原始 File 对象
    url: fileInfo.url,
    metadata: fileInfo.metadata || {},
  };
}
