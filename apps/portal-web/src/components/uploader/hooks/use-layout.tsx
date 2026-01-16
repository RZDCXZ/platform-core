import { useMemo } from "react";

import { DEFAULT_CONFIGS } from "@/components/uploader/constants";
import { DEFAULT_URL_INPUT_CONFIG } from "@/components/uploader/constants/default-configs";
import type {
  CustomInputConfig,
  LayoutState,
  UploaderLayoutConfig,
} from "@/components/uploader/types";
import {
  mergeButtonConfig,
  mergeDragDropConfig,
  mergeFileItemMediaConfig,
  mergeFileListMediaConfig,
  mergeFileListTextConfig,
  mergeMediaSelectorConfig,
} from "@/components/uploader/utils";
import { createHookedContext } from "@/hooks/create-hooked-context";

import { useUpload } from "./use-upload";

/**
 * 扩展的布局配置，包含从顶层传入的参数
 */
export interface ExtendedLayoutConfig extends UploaderLayoutConfig {
  /** 是否支持多文件上传 - 从顶层参数传入 */
  multiple?: boolean;
  /** 最大上传文件数 - 从顶层参数传入 */
  maxFiles?: number;
}

const useHook = (config: ExtendedLayoutConfig = {}): LayoutState => {
  const {
    selector = "button",
    listType = "text-list",
    selectorConfigs = {},
    listConfigs = {},
    customInputs = [],
    maxFiles = 1,
    multiple = false,
    avatarStyle = false,
    readonly = false,
    enableDelete = true,
    enableUrlSelector = true,
  } = config;

  const { files } = useUpload();

  // 合并各种配置
  const mergedButtonConfig = useMemo(
    () => mergeButtonConfig(DEFAULT_CONFIGS.button, selectorConfigs.button),
    [selectorConfigs.button],
  );

  const mergedDragDropConfig = useMemo(
    () =>
      mergeDragDropConfig(DEFAULT_CONFIGS.dragDrop, selectorConfigs.dragDrop),
    [selectorConfigs.dragDrop],
  );

  const mergedMediaSelectorConfig = useMemo(
    () =>
      mergeMediaSelectorConfig(DEFAULT_CONFIGS.media, selectorConfigs.media),
    [selectorConfigs.media],
  );

  const mergedFileListTextConfig = useMemo(
    () =>
      mergeFileListTextConfig(
        DEFAULT_CONFIGS.fileListText,
        listConfigs.fileListText,
      ),
    [listConfigs.fileListText],
  );

  const mergedFileListMediaConfig = useMemo(
    () =>
      mergeFileListMediaConfig(
        DEFAULT_CONFIGS.fileListMedia,
        listConfigs.fileListMedia,
      ),
    [listConfigs.fileListMedia],
  );

  const mergedFileItemMediaConfig = useMemo(
    () =>
      mergeFileItemMediaConfig(
        DEFAULT_CONFIGS.fileItemMedia,
        listConfigs.fileItemMedia,
      ),
    [listConfigs.fileItemMedia],
  );

  // 智能合并 customInputs，确保默认 URL 输入组件始终存在
  const mergedCustomInputs: CustomInputConfig[] = useMemo(() => {
    // 检查用户配置中是否已存在 URL 输入组件
    const hasUrlInput = customInputs.some(
      (input) => input.key === DEFAULT_URL_INPUT_CONFIG.key,
    );

    // 如果用户没有配置 URL 输入组件，则在开头添加默认的
    if (!hasUrlInput && enableUrlSelector) {
      return [DEFAULT_URL_INPUT_CONFIG, ...customInputs];
    }

    // 如果用户已配置 URL 输入组件，则直接返回用户配置
    return customInputs;
  }, [customInputs, enableUrlSelector]);

  // 为选择器过滤的 customInputs（location 为 "selector" 或 "both"）
  const selectorCustomInputs: CustomInputConfig[] = useMemo(() => {
    return mergedCustomInputs.filter(
      (input) =>
        !input.location ||
        input.location === "selector" ||
        input.location === "both",
    );
  }, [mergedCustomInputs]);

  // 为文件项过滤的 customInputs（location 为 "item" 或 "both"）
  const itemCustomInputs: CustomInputConfig[] = useMemo(() => {
    return mergedCustomInputs.filter(
      (input) =>
        !input.location ||
        input.location === "item" ||
        input.location === "both",
    );
  }, [mergedCustomInputs]);

  // 是否显示选择器（只读模式下不显示）
  const showSelector = useMemo(() => {
    return !readonly && files.length < maxFiles;
  }, [files, maxFiles, readonly]);

  return {
    currentSelector: selector,
    currentListType: listType,
    buttonConfig: mergedButtonConfig,
    dragDropConfig: mergedDragDropConfig,
    mediaSelectorConfig: mergedMediaSelectorConfig,
    fileListTextConfig: mergedFileListTextConfig,
    fileListMediaConfig: mergedFileListMediaConfig,
    fileItemMediaConfig: mergedFileItemMediaConfig,
    customInputs: mergedCustomInputs, // 保留原有的完整列表以向后兼容
    selectorCustomInputs, // 用于选择器的自定义输入
    itemCustomInputs, // 用于文件项的自定义输入
    showSelector,
    multiple,
    avatarStyle,
    readonly,
    enableDelete,
  };
};

const [useLayout, LayoutProvider] = createHookedContext(useHook);
export { LayoutProvider, useLayout };
