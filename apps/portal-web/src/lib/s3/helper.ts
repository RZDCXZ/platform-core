/* eslint-disable @typescript-eslint/restrict-template-expressions -- 历史遗留问题，暂时忽略 */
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
