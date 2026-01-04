"use client";

import { useState } from "react";

import { CustomFileInputProps } from "@/components/uploader";
import { Resource } from "@/features";
import { MediaAssetResourceType } from "@/features/common/media-asset/type";
import type { PresetLabelKey } from "@/features/resource-label";

import { ResourcePickerDialog } from "./resource-picker-dialog";
import { ResourcePickerProvider } from "./use-resource-picker";

export type ResourceSelectType = "audio" | MediaAssetResourceType;

export interface ResourcePickerProps {
  open: boolean;
  onClose?: () => void;
  onSelcted: ((url: string, resource?: Resource) => void) | undefined;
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

/**
 * ResourcePicker 适配器组件 - 用于 Uploader 的 customInputs
 */
export interface ResourcePickerAdapterProps extends CustomFileInputProps {
  /** 允许选择的资源类型 */
  allowedTypes?: ResourceSelectType[];
  /** 预设标签键 */
  presetLabelKeys?: PresetLabelKey[];
  /** 当前媒体类型 */
  currentType?: MediaAssetResourceType;
}

export const ResourcePickerAdapter: React.FC<ResourcePickerAdapterProps> = ({
  onFilesChange,
  onClose,
  allowedTypes,
  presetLabelKeys,
  currentType,
}) => {
  const [open, setOpen] = useState(true);

  const handleClose = () => {
    setOpen(false);
    onClose();
  };

  const handleSelected = (url: string, resource?: Resource) => {
    if (resource) {
      onFilesChange([
        {
          url: url,
          name: resource.name,
          type: resource.contentType,
        },
      ]);
      handleClose();
    }
  };

  return (
    <ResourcePicker
      open={open}
      onClose={handleClose}
      onSelcted={handleSelected}
      allowedTypes={allowedTypes}
      presetLabelKeys={presetLabelKeys}
      currentType={currentType}
    />
  );
};
