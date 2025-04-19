/**
 * 是否为 Excel 文件
 * @param file 文件
 * @returns
 */
export const isExcelFile = (file: File) => {
  return (
    file.type === 'application/vnd.ms-excel' || // .xls
    file.type ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ); // .xlsx
};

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
  const index = obj.lastIndexOf('.');
  return obj.substring(index, obj.length);
};

/**
 * 设置文件类型
 * @param type
 * @returns
 */
export const setContentType = (type: string) => {
  if (type.indexOf('.bmp') !== -1) {
    return 'image/bmp';
  } else if (type.indexOf('.gif') !== -1) {
    return 'image/gif';
  } else if (
    type.indexOf('.jpeg') !== -1 ||
    type.indexOf('.jpg') !== -1 ||
    type.indexOf('.png') !== -1
  ) {
    return 'image/jpg';
  } else if (type.indexOf('.zip') !== -1) {
    return 'application/zip';
  }
  return 'application/octet-stream';
};
