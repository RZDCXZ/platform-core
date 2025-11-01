/**
 * 文件类型处理工具
 *
 * 提供文件类型识别、MIME类型转换和文件扩展名处理等功能。
 * 包含完整的文件类型映射表和类型判断辅助函数。
 */

import { FileTypeAlias, AcceptType } from "@/components/uploader/types";

/**
 * 文件类型别名到 MIME 类型数组的映射
 */
export const FILE_TYPE_ALIAS_MAP: Record<FileTypeAlias, string[]> = {
  [FileTypeAlias.IMAGE]: ["image/*"],
  [FileTypeAlias.VIDEO]: ["video/*"],
  [FileTypeAlias.AUDIO]: ["audio/*"],
  [FileTypeAlias.DOCUMENT]: [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
    "text/rtf",
  ],
  [FileTypeAlias.PDF]: ["application/pdf"],
  [FileTypeAlias.OFFICE]: [
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ],
  [FileTypeAlias.EXCEL]: [
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ],
  [FileTypeAlias.TEXT]: [
    "text/plain",
    "text/markdown",
    "text/rtf",
    "text/html",
    "text/css",
  ],
  [FileTypeAlias.CODE]: [
    "application/javascript",
    "application/typescript",
    "application/json",
    "application/xml",
    "text/html",
    "text/css",
    "text/x-python",
    "text/x-java-source",
    "text/x-c++src",
    "text/x-csrc",
  ],
  [FileTypeAlias.ARCHIVE]: [
    "application/zip",
    "application/x-rar-compressed",
    "application/x-7z-compressed",
    "application/x-tar",
    "application/gzip",
  ],
  [FileTypeAlias.RIVE]: ["application/rive"],
};

/**
 * 文件类型别名到 accept 字符串的映射（用于 HTML input）
 */
export const FILE_TYPE_ALIAS_TO_ACCEPT_MAP: Record<FileTypeAlias, string> = {
  [FileTypeAlias.IMAGE]: "image/*",
  [FileTypeAlias.VIDEO]: "video/*",
  [FileTypeAlias.AUDIO]: "audio/*",
  [FileTypeAlias.DOCUMENT]: ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.rtf",
  [FileTypeAlias.PDF]: "application/pdf,.pdf",
  [FileTypeAlias.OFFICE]: ".doc,.docx,.xls,.xlsx,.ppt,.pptx",
  [FileTypeAlias.EXCEL]: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,.xls,.xlsx",
  [FileTypeAlias.TEXT]: "text/*,.txt,.md,.rtf",
  [FileTypeAlias.CODE]: ".js,.ts,.jsx,.tsx,.html,.css,.json,.xml,.py,.java,.cpp,.c,.h",
  [FileTypeAlias.ARCHIVE]: ".zip,.rar,.7z,.tar,.gz,.bz2",
  [FileTypeAlias.RIVE]: ".rive,.riv",
};

/**
 * 检查文件类型是否匹配指定的 accept 类型
 * @param file 文件对象
 * @param acceptType accept 类型字符串
 * @returns 是否匹配
 */
export function checkFileTypeMatch(file: File, acceptType: string): boolean {
  // 通配符匹配（如 image/*）
  if (acceptType.endsWith("/*")) {
    const baseType = acceptType.slice(0, -2);
    return file.type.startsWith(baseType);
  }

  // 扩展名匹配（如 .jpg）
  if (acceptType.startsWith(".")) {
    const extension = acceptType.slice(1).toLowerCase();
    return file.name.toLowerCase().endsWith(`.${extension}`);
  }

  // 精确 MIME 类型匹配
  return file.type === acceptType;
}

/**
 * 检查文件是否匹配文件类型别名
 * @param file 文件对象
 * @param alias 文件类型别名
 * @returns 是否匹配
 */
export function checkFileMatchesAlias(
  file: File,
  alias: FileTypeAlias
): boolean {
  const aliasTypes = FILE_TYPE_ALIAS_MAP[alias];
  return aliasTypes.some(type => checkFileTypeMatch(file, type));
}

/**
 * 将文件类型别名转换为 accept 字符串
 * @param alias 文件类型别名
 * @returns 对应的 accept 字符串
 */
export function convertAliasToAcceptString(alias: FileTypeAlias): string {
  return FILE_TYPE_ALIAS_TO_ACCEPT_MAP[alias];
}

/**
 * 智能转换 accept 配置为标准的 MIME 类型字符串
 * @param accept 接受的文件类型配置
 * @returns 标准的 MIME 类型字符串
 */
export function normalizeAcceptType(accept?: AcceptType): string | undefined {
  if (!accept) {
    return undefined;
  }

  // 如果是数组，递归处理每个元素
  if (Array.isArray(accept)) {
    return accept
      .map((item) => normalizeAcceptType(item))
      .filter(Boolean)
      .join(",");
  }

  // 如果是字符串，检查是否为预定义别名
  if (typeof accept === "string") {
    // 检查是否为预定义别名
    if (Object.values(FileTypeAlias).includes(accept as FileTypeAlias)) {
      return convertAliasToAcceptString(accept as FileTypeAlias);
    }
    // 如果不是别名，直接返回（可能是 MIME 类型或扩展名）
    return accept;
  }

  // 如果是枚举值
  return convertAliasToAcceptString(accept);
}
