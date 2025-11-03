import { MediaAssets } from "@/features/character";

// 获取多媒体资源的优先级显示
export const getPriorityAsset = (mediaAssets?: MediaAssets) => {
  if (!mediaAssets) return null;
  return (
    mediaAssets.riv || mediaAssets.mp4 || mediaAssets.gif || mediaAssets.image
  );
};
