"use client";

import { Package } from "lucide-react";
import React, { useMemo } from "react";

import {
  Uploader,
  type UploaderProps,
  type CustomFileInputProps,
} from "@/components/uploader";
import { createMd5Processor } from "@/components/uploader/processors/md5-processor";
import type { PresetLabelKey } from "@/features/resource-label";

import { createSyncResourceProcessor } from "./processors/sync-resource-processor";
import { ResourcePickerAdapter, type ResourceSelectType } from "./resource-picker";

export interface ResourceUploaderProps extends UploaderProps {
  /** 是否启用资源库选择功能 */
  enableResourcePicker?: boolean;
  /** 是否同步文件到资源库 */
  syncResource?: boolean;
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
  syncResource = false,
  resourcePickerConfig,
  layout,
  context,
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
      location: "selector" as const, // 资源库选择只在初始选择时显示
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

  // 根据 syncResource 配置处理器
  const enhancedContext = useMemo(() => {
    if (!syncResource) {
      return context;
    }

    // 如果需要同步到资源库，则启用 MD5 处理器
    // MD5 值用于资源库的去重和索引
    const syncProcessorConfig = {
      processors: [
        createMd5Processor(),
        createSyncResourceProcessor({
          labelKeys: resourcePickerConfig?.presetLabelKeys,
        }),
      ],
      parallel: false, // MD5 计算串行执行
      timeout: 30000 // 30秒超时
    };

    return {
      ...context,
      processorConfig: context?.processorConfig ? {
        ...context.processorConfig,
        processors: [
          ...(context.processorConfig.processors || []),
          ...syncProcessorConfig.processors,
        ],
      } : syncProcessorConfig,
    };
  }, [syncResource, resourcePickerConfig?.presetLabelKeys, context]);

  return (
    <Uploader
      {...rest}
      layout={enhancedLayout}
      context={enhancedContext}
    />
  );
}
