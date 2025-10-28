"use client";

/**
 * 重构后的上传组件
 * 支持灵活的组件组装配置
 */

import { TusUploady } from "@rpldy/tus-uploady";
import React from "react";

import { cn } from "@/lib/utils";

import { FileListText, FileListMedia } from "./components/file-list";
import {
  ButtonSelector,
  DragDropSelector,
  MediaSelector,
} from "./components/selectors";
import { LayoutProvider } from "./hooks/use-layout";
import { UploadProvider } from "./hooks/use-upload";
import { convertToUploadyProps, normalizeUploaderProps } from "./utils";

import type {
  SelectorType,
  ListType,
  UploaderProps,
} from "./types";

/**
 * 渲染选择器组件
 */
const renderSelectors = (selector: SelectorType) => {
  switch (selector) {
    case "button":
      return <ButtonSelector />;
    case "drag-drop":
      return <DragDropSelector />;
    case "media":
      return <MediaSelector />;
    default:
      return <ButtonSelector />;
  }
};

/**
 * 渲染列表组件
 */
const renderList = (listType: ListType) => {
  switch (listType) {
    case "text-list":
      return <FileListText />;
    case "media-list":
      return <FileListMedia />;
    default:
      return <FileListText />;
  }
};

/**
 * 主上传组件
 */
const Uploader: React.FC<UploaderProps> = (props) => {
  const normalizedConfig = normalizeUploaderProps(props);
  const {
    layoutConfig,
    contextConfig,
    className,
  } = normalizedConfig;

  // 转换为 Uploady 配置
  const uploadyProps = convertToUploadyProps(normalizedConfig);

  const shouldMergeDisplay =
    layoutConfig.selector === "drag-drop" &&
    layoutConfig.selectorConfigs?.dragDrop?.showFileList;

  return (
    <TusUploady {...uploadyProps} webkitdirectory={undefined}>
      <UploadProvider
        {...contextConfig}
        accept={normalizedConfig.accept}
        maxFiles={normalizedConfig.maxFiles}
        maxFileSize={normalizedConfig.maxFileSize}
        minFileSize={normalizedConfig.minFileSize}
      >
        <LayoutProvider
          {...layoutConfig}
          multiple={normalizedConfig.multiple}
          maxFiles={normalizedConfig.maxFiles}
        >
          <div className={cn("space-y-4 h-full", className)}>
            {/* 选择器 */}
            {renderSelectors(layoutConfig.selector!)}

            {/* 文件列表区域 */}
            {(!shouldMergeDisplay && layoutConfig.showList) &&
              renderList(layoutConfig.listType!)}
          </div>
        </LayoutProvider>
      </UploadProvider>
    </TusUploady>
  );
};

export default Uploader;
