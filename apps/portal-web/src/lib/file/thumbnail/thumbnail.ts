import { isImageType, isPDFType, isVideoType } from "@/lib/file/types";

import { generateImageThumbnail } from "./generators/image-generator";
import { generatePDFThumbnail } from "./generators/pdf-generator";
import { generateVideoThumbnail } from "./generators/video-generator";
import {
  ThumbnailOptions,
  ThumbnailResult,
  ImageThumbnailOptions,
  VideoThumbnailOptions,
  PDFThumbnailOptions,
} from "./types";

/**
 * 生成文件缩略图的统一入口函数
 *
 * @param source - 文件源：File 对象或 URL 字符串
 * @param options - 缩略图选项
 * @returns Promise<ThumbnailResult>
 */
export async function generateThumbnail(
  source: string | File,
  options: ThumbnailOptions = {},
): Promise<ThumbnailResult> {
  try {
    if (isImageType(source)) {
      return await generateImageThumbnail(
        source,
        options as ImageThumbnailOptions,
      );
    }

    if (isVideoType(source)) {
      return await generateVideoThumbnail(
        source,
        options as VideoThumbnailOptions,
      );
    }

    if (isPDFType(source)) {
      return await generatePDFThumbnail(source, options as PDFThumbnailOptions);
    }

    return {
      url: null,
      error: "不支持的文件类型",
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "缩略图生成失败";
    return {
      url: null,
      error: errorMessage,
    };
  }
}
