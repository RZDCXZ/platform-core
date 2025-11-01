import { isImageType } from "@/lib/file/types";

/**
 * 生成文件预览 URL
 * @param file 文件对象
 * @returns Promise<string> 预览 URL
 */
export function generateFilePreview(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // 只为图片文件生成预览
    if (!isImageType(file)) {
      resolve("");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      resolve(e.target?.result as string || "");
    };
    reader.onerror = () => {
      reject(new Error("Failed to generate preview"));
    };
    reader.readAsDataURL(file);
  });
}
