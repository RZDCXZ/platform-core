import { randomBytes } from "crypto";

export function randomDigits(length: number): string {
  if (length <= 0) return "";

  // 生成随机字节，然后对 10 取模变成 0-9 的数字
  const buf = randomBytes(length);
  return Array.from(buf, (n) => (n % 10).toString()).join("");
}
