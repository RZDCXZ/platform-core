/**
 * 是否为 Excel 文件
 * @param file 文件
 * @returns
 */
export const isExcelFile = (file: File) =>
  file.type === "application/vnd.ms-excel" || // .xls
  file.type ===
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"; // .xlsx

/**
 * 生成随机文件名称
 * 规则八位随机字符，加下划线连接时间戳
 */
export const getFileNameUUID = () => {
  function rx() {
    return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
  }
  return `${+new Date()}_${rx()}${rx()}`;
};

/**
 * 获取文件的后缀名
 */

export const getFileSuffix = (fileName: string) => {
  const obj = fileName;
  const index = obj.lastIndexOf(".");
  return obj.substring(index, obj.length);
};

/**
 * 设置文件类型
 * @param type
 * @returns
 */
export const setContentType = (type: string) => {
  if (type.includes(".bmp")) {
    return "image/bmp";
  } else if (type.includes(".gif")) {
    return "image/gif";
  } else if (
    type.includes(".jpeg") ||
    type.includes(".jpg") ||
    type.includes(".png")
  ) {
    return "image/jpg";
  } else if (type.includes(".zip")) {
    return "application/zip";
  }
  return "application/octet-stream";
};

/**
 * 生成唯一文件名
 * @param originalName 原始文件名（可选）
 * @returns 唯一文件名
 */
export const generateUniqueFileName = (originalName?: string): string => {
  const timestamp = Date.now();
  const randomString = Math.random().toString(16).substring(2, 10);

  if (originalName) {
    const extension = originalName.substring(originalName.lastIndexOf("."));
    return `${timestamp}_${randomString}${extension}`;
  } else {
    return `${timestamp}_${randomString}`;
  }
};

/**
 * 构建对象存储路径
 * @param segments 路径片段数组
 * @returns 完整的对象 key
 */
export const buildObjectPath = (
  ...segments: (string | null | undefined)[]
): string => {
  return segments
    .filter(Boolean)
    .map((segment) => segment!.replace(/^\/+|\/+$/g, ""))
    .filter(Boolean)
    .join("/");
};

/**
 * 构建完整的对象 URL
 * @param key 对象 key
 * @param options 配置选项
 * @returns 完整的对象 URL
 */
export const buildObjectUrl = (
  key: string,
  options: {
    domain: string;
    bucket: string;
    virtualHostedStyle: boolean;
  }
): string => {
  const { domain, bucket, virtualHostedStyle } = options;
  if (virtualHostedStyle) {
    return `${domain}/${key}`;
  } else {
    return `${domain}/${bucket}/${key}`;
  }
};
