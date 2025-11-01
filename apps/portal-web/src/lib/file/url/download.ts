/**
 * 生成下载文件的 URL
 * @param filePath - 文件路径
 * @param fileName - 下载时的文件名（可选）
 * @returns 下载 URL 字符串
 */
export function getDownloadUrl(filePath: string, fileName?: string): string {
  const downloadUrl = new URL("/api/download", window.location.origin);
  downloadUrl.searchParams.set("filePath", filePath);
  if (fileName) {
    downloadUrl.searchParams.set("fileName", fileName);
  }
  return downloadUrl.toString();
}
