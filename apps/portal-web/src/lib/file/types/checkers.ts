import { EXTENSION_TO_MIME_MAP, getFileExtension } from "./mime";

/**
 * 通用的文件类型判断函数
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @param mimeCheck MIME 类型检查函数
 * @param extensionCheck 扩展名检查函数
 * @returns 是否匹配指定类型
 */
function checkFileType(
  file: File | string,
  mimeCheck: (mimeType: string) => boolean,
  extensionCheck: (extension: string) => boolean,
): boolean {
  if (typeof file === "string") {
    // 如果是 MIME 类型字符串
    if (mimeCheck(file)) {
      return true;
    }

    // 如果是文件路径或文件名，检查扩展名
    const extension = getFileExtension(file);
    if (extensionCheck(extension)) {
      return true;
    }

    // 通过扩展名映射查找 MIME 类型
    const mimeType = EXTENSION_TO_MIME_MAP[extension];
    return mimeType ? mimeCheck(mimeType) : false;
  }

  // File 对象
  if (mimeCheck(file.type)) {
    return true;
  }

  // 如果 MIME 类型不明确，检查文件扩展名
  if (file.type === "application/octet-stream" || file.type === "") {
    const extension = getFileExtension(file.name);
    if (extensionCheck(extension)) {
      return true;
    }

    // 通过扩展名映射查找 MIME 类型
    const mimeType = EXTENSION_TO_MIME_MAP[extension];
    return mimeType ? mimeCheck(mimeType) : false;
  }

  return false;
}

/**
 * 判断文件是否为图片类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为图片类型
 */
export function isImageType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) => mimeType.startsWith("image/"),
    () => false, // 图片类型主要通过 MIME 类型判断
  );
}

/**
 * 判断文件是否为视频类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为视频类型
 */
export function isVideoType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) => mimeType.startsWith("video/"),
    () => false, // 视频类型主要通过 MIME 类型判断
  );
}

/**
 * 判断文件是否为音频类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为音频类型
 */
export function isAudioType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) => mimeType.startsWith("audio/"),
    () => false, // 音频类型主要通过 MIME 类型判断
  );
}

/**
 * 判断文件是否为 PDF 类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 PDF 类型
 */
export function isPDFType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) => mimeType === "application/pdf",
    (extension) => extension === "pdf",
  );
}

/**
 * 判断文件是否为 Rive 类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 Rive 类型
 */
export function isRiveType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) => mimeType === "application/rive",
    (extension) => extension === "rive" || extension === "riv",
  );
}

/**
 * 判断文件是否为 SVG 文件
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 SVG 文件
 */
export function isSvgFile(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) => mimeType === "image/svg+xml",
    (extension) => extension === "svg",
  );
}

/**
 * 判断文件是否为文本类型
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为文本类型
 */
export function isTextType(file: File | string): boolean {
  const textExtensions = [
    "txt",
    "md",
    "markdown",
    "rtf",
    "html",
    "htm",
    "css",
    "log",
    "csv",
    "js",
    "mjs",
    "ts",
    "jsx",
    "tsx",
    "json",
    "xml",
    "yml",
    "yaml",
    "py",
    "java",
    "cpp",
    "c",
    "h",
    "php",
    "rb",
    "go",
    "rs",
  ];

  return checkFileType(
    file,
    (mimeType) =>
      mimeType.startsWith("text/") ||
      mimeType === "application/javascript" ||
      mimeType === "application/typescript" ||
      mimeType === "application/json" ||
      mimeType === "application/xml" ||
      mimeType === "application/x-yaml",
    (extension) => textExtensions.includes(extension),
  );
}

/**
 * 判断文件是否为 Microsoft Word 文档
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 Word 文档
 */
export function isWordType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) =>
      mimeType ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      mimeType === "application/msword",
    (extension) => extension === "docx" || extension === "doc",
  );
}

/**
 * 判断文件是否为 Microsoft Excel 表格
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 Excel 表格
 */
export function isExcelType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) =>
      mimeType ===
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      mimeType === "application/vnd.ms-excel" ||
      mimeType === "text/csv",
    (extension) =>
      extension === "xlsx" || extension === "xls" || extension === "csv",
  );
}

/**
 * 判断文件是否为 Microsoft PowerPoint 演示文稿
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为 PowerPoint 演示文稿
 */
export function isPowerPointType(file: File | string): boolean {
  return checkFileType(
    file,
    (mimeType) =>
      mimeType ===
        "application/vnd.openxmlformats-officedocument.presentationml.presentation" ||
      mimeType === "application/vnd.ms-powerpoint",
    (extension) => extension === "pptx" || extension === "ppt",
  );
}

/**
 * 判断文件是否为压缩文件
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为压缩文件
 */
export function isArchiveType(file: File | string): boolean {
  const archiveExtensions = [
    "zip",
    "rar",
    "7z",
    "tar",
    "gz",
    "bz2",
    "xz",
    "tar.gz",
    "tar.bz2",
    "tar.xz",
  ];

  return checkFileType(
    file,
    (mimeType) =>
      mimeType === "application/zip" ||
      mimeType === "application/x-rar-compressed" ||
      mimeType === "application/x-7z-compressed" ||
      mimeType === "application/gzip" ||
      mimeType === "application/x-tar" ||
      mimeType === "application/x-bzip2" ||
      mimeType === "application/x-xz",
    (extension) => archiveExtensions.includes(extension),
  );
}

/**
 * 判断文件是否为数据库文件
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为数据库文件
 */
export function isDatabaseType(file: File | string): boolean {
  const dbExtensions = ["db", "sqlite", "sqlite3", "mdb", "accdb"];

  return checkFileType(
    file,
    (mimeType) =>
      mimeType === "application/x-sqlite3" ||
      mimeType === "application/vnd.sqlite3" ||
      mimeType.includes("database"),
    (extension) => dbExtensions.includes(extension),
  );
}

/**
 * 判断文件是否为代码文件
 * @param file 文件对象或 MIME 类型字符串或文件名
 * @returns 是否为代码文件
 */
export function isCodeType(file: File | string): boolean {
  const codeExtensions = [
    "js",
    "mjs",
    "ts",
    "jsx",
    "tsx",
    "json",
    "css",
    "html",
    "htm",
    "xml",
    "py",
    "java",
    "cpp",
    "c",
    "h",
    "php",
    "rb",
    "go",
    "rs",
    "swift",
    "kt",
  ];

  return checkFileType(
    file,
    (mimeType) =>
      mimeType === "application/javascript" ||
      mimeType === "application/typescript" ||
      mimeType === "text/javascript" ||
      mimeType === "application/json" ||
      mimeType === "text/css" ||
      mimeType === "text/html" ||
      mimeType === "application/xml" ||
      mimeType === "text/xml",
    (extension) => codeExtensions.includes(extension),
  );
}
