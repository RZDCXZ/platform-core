"use client";

import { MediaAssetResourceType } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { PresetLabelKey } from "@/features/resource-label";

import { ResourcePickerDialog } from "./resource-picker-dialog";
import { ResourcePickerProvider } from "./use-resource-picker";

export type ResourceSelectType = "audio" | MediaAssetResourceType;

export interface ResourcePickerProps {
  open: boolean;
  onClose?: () => void;
  onSelcted: ((url: string) => void) | undefined;
  allowedTypes?: ResourceSelectType[]; // ✅ 使用约束类型
  presetLabelKeys?: PresetLabelKey[];
  currentType?: MediaAssetResourceType;
}

export function ResourcePicker(props: ResourcePickerProps) {
  return (
    <ResourcePickerProvider
      {...props}
      presetLabelKeys={props.presetLabelKeys ?? []}
    >
      <ResourcePickerDialog />
    </ResourcePickerProvider>
  );
}
