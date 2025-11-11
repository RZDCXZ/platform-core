import { MediaAssets } from "@/features";

/**
 * 检查媒体资源是否包含任意类型的资源
 */
export const hasAnyAsset = (mediaAssets?: MediaAssets): boolean => {
  if (!mediaAssets) return false;

  return Boolean(
    mediaAssets.image?.url ||
      mediaAssets.mp4?.url ||
      mediaAssets.riv?.url ||
      mediaAssets.gif?.url,
  );
};
