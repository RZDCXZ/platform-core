/**
 * 扩展名到 MIME 类型的完整映射表
 */
export const EXTENSION_TO_MIME_MAP: Record<string, string> = {
  // 图片
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jfif: "image/jpeg",
  pjpeg: "image/jpeg",
  pjp: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  svg: "image/svg+xml",
  bmp: "image/bmp",
  ico: "image/x-icon",
  tiff: "image/tiff",
  tif: "image/tiff",

  // 视频
  mp4: "video/mp4",
  avi: "video/x-msvideo",
  mov: "video/quicktime",
  wmv: "video/x-ms-wmv",
  flv: "video/x-flv",
  webm: "video/webm",
  mkv: "video/x-matroska",
  m4v: "video/x-m4v",
  ogm: "video/ogg",
  ogv: "video/ogg",
  mpg: "video/mpeg",
  mpeg: "video/mpeg",
  asx: "video/x-ms-asf",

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
