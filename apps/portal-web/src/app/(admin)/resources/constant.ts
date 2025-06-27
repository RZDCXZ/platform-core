// 文件类型映射表
export const fileTypeMap: Record<string, string> = {
  // 音频文件
  mp3: "audio/mp3",
  wav: "audio/wav",
  m4a: "audio/m4a",
  ogg: "audio/ogg",

  // 图片文件
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",

  // 视频文件
  mp4: "video/mp4",
  mov: "video/quicktime",
  avi: "video/avi",
  webm: "video/webm",
  wmv: "video/x-ms-wmv",

  // 文档文件
  doc: "application/msword",
  docx: "application/msword",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.ms-excel",
  pdf: "application/pdf",

  // 压缩文件
  zip: "application/zip",
  rar: "application/x-rar-compressed",

  // riv 文件
  riv: "application/rive",

  // 其他文件
  default: "application/octet-stream",
};
