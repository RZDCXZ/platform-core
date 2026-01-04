/**
 * PDF缩略图生成器
 */

import * as pdfjsLib from "pdfjs-dist";

import {
  PDFThumbnailOptions,
  ThumbnailResult,
} from "@/lib/file/thumbnail/types";

// 配置 PDF.js worker
import "pdfjs-dist/build/pdf.worker.mjs";

/**
 * 生成PDF缩略图
 *
 * @param source - PDF源：File 对象或 URL 字符串
 * @param options - 缩略图选项
 * @returns Promise<ThumbnailResult>
 */
export async function generatePDFThumbnail(
  source: string | File,
  options: PDFThumbnailOptions = {},
): Promise<ThumbnailResult> {
  const {
    quality = 0.8,
    scale = 1.0,
    pageNumber = 1,
    format = "png",
  } = options;

  try {
    let url: string;
    let shouldCleanupUrl = false;

    if (typeof source === "string") {
      url = source;
    } else {
      url = URL.createObjectURL(source);
      shouldCleanupUrl = true;
    }

    try {
      // 加载 PDF 文档
      const loadingTask = pdfjsLib.getDocument(url);
      const pdf = await loadingTask.promise;

      // 获取指定页面
      const page = await pdf.getPage(pageNumber);

      // 设置视口
      const viewport = page.getViewport({ scale });

      // 创建 canvas
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Failed to get canvas context");
      }

      canvas.width = viewport.width;
      canvas.height = viewport.height;

      // 渲染 PDF 页面到 canvas
      await page.render({
        canvasContext: context,
        viewport,
      }).promise;

      // 转换为图片 URL
      const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
      const dataURL = canvas.toDataURL(mimeType, quality);

      return { url: dataURL };
    } finally {
      // 清理 blob URL
      if (shouldCleanupUrl) {
        URL.revokeObjectURL(url);
      }
    }
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "PDF缩略图生成失败";
    return { url: null, error: errorMessage };
  }
}
