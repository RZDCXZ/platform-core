"use client";

import { Package, FileType2 } from "lucide-react";
import React, { useMemo } from "react";

import {
  Uploader,
  type UploaderProps,
  type CustomFileInputProps,
} from "@/components/uploader";
import { createMd5Processor } from "@/components/uploader/processors/md5-processor";
import type { PresetLabelKey } from "@/features/resource-label";

import { FileInfoEditor } from "./media-asset/file-info-editor";
import { createSyncResourceProcessor } from "./processors/sync-resource-processor";
import {
  ResourcePickerAdapter,
  type ResourceSelectType,
} from "./resource-picker";

export interface ResourceUploaderProps extends UploaderProps {
  /** 是否启用资源库选择功能 */
  enableResourcePicker?: boolean;
  /** 是否启用文件信息编辑功能 */
  enableFileInfoEditor?: boolean;
  /** 是否同步文件到资源库 */
  syncResource?: boolean;
  /** 是否启用文件 MD5 计算 */
  enableHash?: boolean;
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
  enableFileInfoEditor = false,
  syncResource = false,
  enableHash = false,
  resourcePickerConfig,
  layout,
  context,
  ...rest
}: ResourceUploaderProps) {
  // 构建 customInputs 配置
  const customInputs = useMemo(() => {
    const existingInputs = layout?.customInputs || [];
    const newInputs = [...existingInputs];

    // 添加资源库选择器
    if (enableResourcePicker) {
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
        (input) => input.key === resourcePickerInput.key,
      );

      if (!hasResourcePicker) {
        newInputs.push(resourcePickerInput);
      }
    }

    // 添加文件信息编辑器
    if (enableFileInfoEditor) {
      const fileInfoEditorInput = {
        key: "file-info-editor",
        label: "信息",
        icon: <FileType2 className="h-4 w-4" />,
        component: (props: CustomFileInputProps) => (
          <FileInfoEditor {...props} />
        ),
        location: "item" as const, // 文件信息编辑器只在文件项中显示
      };

      // 检查是否已存在相同的 key，避免重复添加
      const hasFileInfoEditor = existingInputs.some(
        (input) => input.key === fileInfoEditorInput.key,
      );

      if (!hasFileInfoEditor) {
        newInputs.push(fileInfoEditorInput);
      }
    }

    return newInputs;
  }, [
    enableResourcePicker,
    enableFileInfoEditor,
    resourcePickerConfig,
    layout?.customInputs,
  ]);

  // 合并 layout 配置
  const enhancedLayout = {
    ...layout,
    customInputs,
  };

  // 根据 enableHash 或 syncResource 配置处理器
  const enhancedContext = useMemo(() => {
    // 如果不需要 hash 也不需要同步资源库，直接返回原 context
    if (!enableHash && !syncResource) {
      return context;
    }

    const processors = [];

    // 如果启用 hash 或需要同步资源库，都需要 MD5 处理器
    // MD5 值用于资源库的去重和索引
    processors.push(createMd5Processor());

    // 只有 syncResource 时才添加同步处理器
    if (syncResource) {
      processors.push(
        createSyncResourceProcessor({
          labelKeys: resourcePickerConfig?.presetLabelKeys,
        }),
      );
    }

    const processorConfig = {
      processors,
      parallel: false, // MD5 计算串行执行
      timeout: 30000, // 30秒超时
    };

    return {
      ...context,
      processorConfig: context?.processorConfig
        ? {
            ...context.processorConfig,
            processors: [
              ...(context.processorConfig.processors || []),
              ...processorConfig.processors,
            ],
          }
        : processorConfig,
    };
  }, [
    enableHash,
    syncResource,
    resourcePickerConfig?.presetLabelKeys,
    context,
  ]);

  return (
    <Uploader {...rest} layout={enhancedLayout} context={enhancedContext} />
  );
}
