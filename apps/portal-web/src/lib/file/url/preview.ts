import { getDownloadUrl } from "./download";

/**
 * 生成文件预览 URL
 * @param fileUrl 文件链接
 * @returns string 预览 URL
 */
export function generateFilePreview(fileUrl: string): string {
  if (fileUrl.includes("private")) {
    return getDownloadUrl(fileUrl);
  }
  return fileUrl;
}
