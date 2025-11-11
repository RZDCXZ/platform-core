import { MediaAssets } from "@/features";

/**
 * 媒体资源字段定义
 */
export interface MediaAssetField {
  label: string;
  id: string;
  value?: MediaAssets;
  dir?: string;
  presetLabelKeys?: string[];
}

export type MediaAssetMode = "view" | "edit";
