/**
 * 从 URL 提取文件名
 * @param url 文件 URL
 * @returns 提取的文件名
 */
export function getFileNameFromUrl(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const filename = pathname.split("/").pop() || "";
    return decodeURIComponent(filename) || `file-${Date.now()}`;
  } catch {
    // 如果 URL 解析失败，尝试从路径提取
    const parts = url.split("/");
    return parts[parts.length - 1] || `file-${Date.now()}`;
  }
}

/**
 * 获取没有扩展名的文件名
 * @param url 文件 URL
 * @returns 没有扩展名的文件名
 */
export function getFileNameWithoutExtension(url: string): string {
  const filename = getFileNameFromUrl(url);
  const lastDotIndex = filename.lastIndexOf(".");
  if (lastDotIndex === -1) {
    return filename;
  }
  return filename.substring(0, lastDotIndex);
}
