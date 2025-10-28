/**
 * 文件类型处理工具
 *
 * 提供文件类型识别、MIME类型转换和文件扩展名处理等功能。
 * 包含完整的文件类型映射表和类型判断辅助函数。
 */

import { FileTypeAlias, AcceptType } from "@/components/uploader/types";

/**
 * 扩展名到 MIME 类型的完整映射表
 */
export const EXTENSION_TO_MIME_MAP: Record<string, string> = {
  // 图片
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  bmp: "image/bmp",
  ico: "image/x-icon",
  tiff: "image/tiff",

  // 视频
  mp4: "video/mp4",
  avi: "video/x-msvideo",
  mov: "video/quicktime",
  wmv: "video/x-ms-wmv",
  flv: "video/x-flv",
  webm: "video/webm",
  mkv: "video/x-matroska",
  m4v: "video/x-m4v",

  // 音频
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  flac: "audio/flac",
  aac: "audio/aac",
  m4a: "audio/mp4",
  wma: "audio/x-ms-wma",

  // 文档
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",

  // 文本
  txt: "text/plain",
  md: "text/markdown",
  markdown: "text/markdown",
  rtf: "text/rtf",
  html: "text/html",
  htm: "text/html",
  css: "text/css",
  log: "text/plain",
  csv: "text/csv",

  // 代码
  js: "application/javascript",
  mjs: "application/javascript",
  ts: "application/typescript",
  jsx: "application/javascript",
  tsx: "application/typescript",
  json: "application/json",
  xml: "application/xml",
  yml: "application/x-yaml",
  yaml: "application/x-yaml",
  py: "text/x-python",
  java: "text/x-java-source",
  cpp: "text/x-c++src",
  c: "text/x-csrc",
  h: "text/x-chdr",
  php: "application/x-httpd-php",
  rb: "text/x-ruby",
  go: "text/x-go",
  rs: "text/x-rustsrc",

  // 压缩
  zip: "application/zip",
  rar: "application/x-rar-compressed",
  "7z": "application/x-7z-compressed",
  tar: "application/x-tar",
  gz: "application/gzip",
  gzip: "application/gzip",
  bz2: "application/x-bzip2",

  // 数据库
  db: "application/x-sqlite3",
  sqlite: "application/x-sqlite3",
  sqlite3: "application/x-sqlite3",

  // 特殊格式
  rive: "application/rive",
  riv: "application/rive",
};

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
 * 从文件名提取扩展名
 * @param filename 文件名
 * @returns 扩展名（不含点号，小写）
 */
export function getFileExtension(filename: string): string {
  const parts = filename.split(".");
  return parts.length > 1 ? parts.pop()!.toLowerCase() : "";
}

/**
 * 根据文件名推断 MIME 类型
 * @param filename 文件名
 * @returns MIME 类型字符串
 */
export function getMimeTypeFromFilename(filename: string): string {
  const extension = getFileExtension(filename);
  return EXTENSION_TO_MIME_MAP[extension] || "application/octet-stream";
}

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

/**
 * 判断文件是否为图片类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为图片类型
 */
export function isImageType(file: File | string): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型
    if (file.startsWith("image/")) {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    const mimeType = EXTENSION_TO_MIME_MAP[extension];
    return mimeType ? mimeType.startsWith("image/") : false;
  }

  // File 对象
  return (
    file.type.startsWith("image/") ||
    (file.type === "application/octet-stream" &&
     (() => {
       const extension = getFileExtension(file.name);
       const mimeType = EXTENSION_TO_MIME_MAP[extension];
       return mimeType ? mimeType.startsWith("image/") : false;
     })())
  );
}

/**
 * 判断文件是否为视频类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为视频类型
 */
export function isVideoType(file: File | string): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型
    if (file.startsWith("video/")) {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    const mimeType = EXTENSION_TO_MIME_MAP[extension];
    return mimeType ? mimeType.startsWith("video/") : false;
  }

  // File 对象
  return (
    file.type.startsWith("video/") ||
    (file.type === "application/octet-stream" &&
     (() => {
       const extension = getFileExtension(file.name);
       const mimeType = EXTENSION_TO_MIME_MAP[extension];
       return mimeType ? mimeType.startsWith("video/") : false;
     })())
  );
}

/**
 * 判断文件是否为音频类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为音频类型
 */
export function isAudioType(file: File | string): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型
    if (file.startsWith("audio/")) {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    const mimeType = EXTENSION_TO_MIME_MAP[extension];
    return mimeType ? mimeType.startsWith("audio/") : false;
  }

  // File 对象
  return (
    file.type.startsWith("audio/") ||
    (file.type === "application/octet-stream" &&
     (() => {
       const extension = getFileExtension(file.name);
       const mimeType = EXTENSION_TO_MIME_MAP[extension];
       return mimeType ? mimeType.startsWith("audio/") : false;
     })())
  );
}

/**
 * 判断文件是否为 PDF 类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 PDF 类型
 */
export function isPDFType(file: File | string): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型
    if (file === "application/pdf") {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    return extension === ".pdf";
  }

  // File 对象
  return (
    file.type === "application/pdf" ||
    (file.type === "application/octet-stream" &&
     file.name.toLowerCase().endsWith(".pdf"))
  );
}

/**
 * 判断文件是否为 Rive 类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 Rive 类型
 */
export function isRiveType(file: File | string): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型
    if (file === "application/rive") {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    return extension === "rive" || extension === "riv";
  }

  // File 对象
  return (
    file.type === "application/rive" ||
    (file.type === "application/octet-stream" &&
     (file.name.toLowerCase().endsWith(".rive") || file.name.toLowerCase().endsWith(".riv")))
  );
}

/**
 * 判断文件是否为文本类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为文本类型
 */
export function isTextType(file: File | string): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型
    if (file.startsWith("text/") ||
        file === "application/javascript" ||
        file === "application/typescript" ||
        file === "application/json" ||
        file === "application/xml" ||
        file === "application/x-yaml") {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    const textExtensions = [
      "txt", "md", "markdown", "rtf", "html", "htm", "css", "log", "csv",
      "js", "mjs", "ts", "jsx", "tsx", "json", "xml", "yml", "yaml",
      "py", "java", "cpp", "c", "h", "php", "rb", "go", "rs"
    ];
    return textExtensions.includes(extension);
  }

  // File 对象
  const isTextMime = file.type.startsWith("text/") ||
    file.type === "application/javascript" ||
    file.type === "application/typescript" ||
    file.type === "application/json" ||
    file.type === "application/xml" ||
    file.type === "application/x-yaml";

  if (isTextMime) {
    return true;
  }

  // 如果 MIME 类型不明确，检查文件扩展名
  if (file.type === "application/octet-stream" || file.type === "") {
    const extension = getFileExtension(file.name);
    const textExtensions = [
      "txt", "md", "markdown", "rtf", "html", "htm", "css", "log", "csv",
      "js", "mjs", "ts", "jsx", "tsx", "json", "xml", "yml", "yaml",
      "py", "java", "cpp", "c", "h", "php", "rb", "go", "rs"
    ];
    return textExtensions.includes(extension);
  }

  return false;
}
