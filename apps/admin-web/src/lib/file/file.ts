import { RcFile } from "antd/lib/upload";

/**
 * 通过 filereader 读取文件
 */
export function readFile(file: RcFile): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      const data = e.target?.result;
      if (data) {
        resolve(data as Buffer);
      } else {
        reject(new Error("read file error, data is empty"));
      }
    };
    reader.onerror = (e) => {
      reject(e);
    };
    reader.readAsArrayBuffer(file);
  });
}

/**
 * 裁切图片
 * @param url 图片 url
 * @param size 裁切尺寸
 * @returns 裁切后的图片 base64
 */
export const cropImageBySize = (url: string, size: { width: number; height: number }): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("无法创建 canvas context"));
        return;
      }

      // 设置目标尺寸
      const targetWidth = size.width;
      const targetHeight = size.height;
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      // 计算裁切参数
      const ratio = img.width / img.height;
      const targetRatio = targetWidth / targetHeight;

      let sx = 0,
        sy = 0,
        sWidth = img.width,
        sHeight = img.height;

      if (ratio > targetRatio) {
        // 原图更宽，需要在宽度上裁切
        sWidth = img.height * targetRatio;
        sx = (img.width - sWidth) / 2;
      } else {
        // 原图更高，需要在高度上裁切
        sHeight = img.width / targetRatio;
        sy = (img.height - sHeight) / 2;
      }

      // 绘制裁切后的图片
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, targetWidth, targetHeight);

      // 转换为 base64
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.onerror = () => reject(new Error("图片加载失败"));
    img.src = url;
  });
};
