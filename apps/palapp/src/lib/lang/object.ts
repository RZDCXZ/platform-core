// 递归移除所有值为null的字段
export const removeNullValue = (obj: object) => {
  if (typeof obj === 'object') {
    Object.keys(obj).forEach((key) => {
      if (obj[key] === null) {
        delete obj[key];
      } else if (typeof obj[key] === 'object') {
        removeNullValue(obj[key]);
      }
    });
  }
};
