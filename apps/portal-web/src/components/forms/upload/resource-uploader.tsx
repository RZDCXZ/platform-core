"use client";

import { Package } from "lucide-react";
import React, { useMemo } from "react";

import { ResourcePickerAdapter, type ResourceSelectType } from "@/components/resource-picker";
import {
  Uploader,
  type UploaderProps,
  type CustomFileInputProps,
} from "@/components/uploader";
import type { PresetLabelKey } from "@/features/resource-label";

export interface ResourceUploaderProps extends UploaderProps {
  /** 是否启用资源库选择功能 */
  enableResourcePicker?: boolean;
  /** 资源库选择器配置 */
  resourcePickerConfig?: {
    /** 允许选择的资源类型 */
    allowedTypes?: ResourceSelectType[];
    /** 预设标签键 */
    presetLabelKeys?: PresetLabelKey[];
    /** 当前媒体类型 */
    currentType?: ResourceSelectType;
    /** 显示标签 */
    label?: string;
  };
}

/**
 * 集成资源库功能的上传组件
 */
export function ResourceUploader({
  enableResourcePicker = false,
  resourcePickerConfig,
  layout,
  ...rest
}: ResourceUploaderProps) {
  // 构建 customInputs 配置
  const customInputs = useMemo(() => {
    const existingInputs = layout?.customInputs || [];

    if (!enableResourcePicker) {
      return existingInputs;
    }

    const resourcePickerInput = {
      key: "resource-picker",
      label: resourcePickerConfig?.label || "资源库",
      icon: <Package className="h-4 w-4" />,
      component: (props: CustomFileInputProps) => (
        <ResourcePickerAdapter
          {...props}
          allowedTypes={resourcePickerConfig?.allowedTypes}
          presetLabelKeys={resourcePickerConfig?.presetLabelKeys}
          currentType={
            resourcePickerConfig?.currentType &&
            resourcePickerConfig.currentType !== "audio"
              ? resourcePickerConfig.currentType
              : undefined
          }
        />
      ),
    };

    // 检查是否已存在相同的 key，避免重复添加
    const hasResourcePicker = existingInputs.some(
      input => input.key === resourcePickerInput.key
    );

    if (hasResourcePicker) {
      return existingInputs;
    }

    return [...existingInputs, resourcePickerInput];
  }, [enableResourcePicker, resourcePickerConfig, layout?.customInputs]);

  // 合并 layout 配置
  const enhancedLayout = {
    ...layout,
    customInputs,
  };

  return (
    <Uploader
      {...rest}
      layout={enhancedLayout}
    />
  );
}
