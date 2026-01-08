export const phoneIsCN = (input: string) => input === "+86";

export function maskPhoneNumber(phone?: string) {
  if (!phone) return null;
  const len = phone.length;
  if (len >= 7 && len <= 9) {
    return phone.replace(/(\d{2})\d+(\d{2})/, "$1***$2");
  }
  if (len >= 10 && len <= 12) {
    return phone.replace(/(\d{3})\d+(\d{4})/, "$1****$2");
  }
  if (len >= 13 && len <= 15) {
    return phone.replace(/(\d{3})\d+(\d{4})/, "$1****$2");
  }
  if (len >= 16) {
    return phone.replace(/(\d{4})\d+(\d{4})/, "$1****$2");
  }
  return phone;
}

/**
 * 格式化手机号 例：+86 138****8000
 * @param dialingPrefix - 区号
 * @param phone - 手机号
 * @param defaultValue - 默认值
 * @param isMask - 是否脱敏，默认 true
 * @returns 手机号
 */
export function getFormattedPhoneNumber({
  dialingPrefix,
  phone,
  defaultValue = "--",
  isMask = true,
}: {
  dialingPrefix?: string;
  phone?: string;
  defaultValue?: string | undefined;
  isMask?: boolean;
}): string | undefined {
  if (!dialingPrefix || !phone) {
    return defaultValue;
  }

  if (!isMask) {
    return `${dialingPrefix} ${phone}`;
  }

  // 获取手机号前三位和后四位，中间用星号代替
  const prefix = phone.substring(0, 3);
  const suffix = phone.substring(phone.length - 4);
  const maskedPhone = `${prefix}${"*".repeat(phone.length - 7)}${suffix}`;

  return `${dialingPrefix} ${maskedPhone}`;
}
