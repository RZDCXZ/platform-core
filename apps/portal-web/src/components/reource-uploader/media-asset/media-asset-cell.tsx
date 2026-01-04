"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { memo, useCallback, useMemo } from "react";

import { FileThumbnail } from "@/components/file-viewer";
import { ResourceUploader } from "@/components/reource-uploader";
import { UploadFileInfo, UploadCallbacks } from "@/components/uploader";
import { Asset, PresetLabelKey } from "@/features";
import { MediaAssetResourceType } from "@/features/common/media-asset/type";

import { MediaAssetField, MediaAssetMode } from "./types";

/**
 * 资源预览组件 - 用于查看模式下显示媒体资源缩略图
 */
const AssetViewer = memo(function AssetViewer({ asset }: { asset?: Asset }) {
  if (!asset?.url) {
    return (
      <div className="text-foreground/35 flex size-[56px] items-center justify-center">
        无
      </div>
    );
  }
  return (
    <FileThumbnail
      className="rounded-xl"
      fileUrl={asset.url}
      type={asset.mimeType}
    />
  );
});

/**
 * 资源编辑组件 - 用于编辑模式下的媒体资源上传和管理
 */
const AssetEditor = memo(function AssetEditor({
  asset,
  assetType,
  presetLabelKeys = [],
  onUpdate,
  uploadDir,
  callbacks,
}: {
  asset?: Asset;
  assetType: MediaAssetResourceType;
  presetLabelKeys?: PresetLabelKey[];
  uploadDir?: string;
  onUpdate?: (data?: Asset) => void;
  callbacks?: UploadCallbacks;
}) {
  const accept = useMemo(() => {
    switch (assetType) {
      case "image":
        return [
          "image/jpeg",
          "image/jpg",
          "image/png",
          "image/webp",
          "image/bmp",
          "image/tiff",
        ];
      case "gif":
        return "image/gif";
      case "mp4":
        return "video/*";
      case "riv":
        return ".riv";
      default:
        return "";
    }
  }, [assetType]);

  const handleUploadSuccess = useCallback(
    (fileInfo: UploadFileInfo) => {
      if (fileInfo.url) {
        onUpdate?.({
          url: fileInfo.url,
          mimeType: fileInfo.type || "",
          settings: (fileInfo.metadata?.settings as string) || "",
        });
      }
      // 调用外部回调
      callbacks?.onSuccess?.(fileInfo);
    },
    [onUpdate, callbacks],
  );

  const handleRemove = useCallback(
    (fileInfo: UploadFileInfo) => {
      onUpdate?.(undefined);
      // 调用外部回调
      callbacks?.onRemove?.(fileInfo);
    },
    [onUpdate, callbacks],
  );

  const handleValidationFailed = useCallback(
    (fileInfo: UploadFileInfo, error: string) => {
      console.warn(`文件 ${fileInfo.name} 验证失败: ${error}`);
      // 调用外部回调
      callbacks?.onValidationFailed?.(fileInfo, error);
    },
    [callbacks],
  );

  const initialFiles = useMemo(() => {
    if (!asset?.url) {
      return [];
    }
    return [
      {
        url: asset.url,
        type: asset.mimeType,
        metadata: {
          settings: asset.settings,
        },
      },
    ];
  }, [asset]);

  return (
    <ResourceUploader
      enableFileInfoEditor={true}
      enableResourcePicker={true}
      syncResource={true}
      resourcePickerConfig={{
        allowedTypes: [assetType],
        presetLabelKeys: presetLabelKeys,
        currentType: assetType,
      }}
      layout={{
        listType: "media-list",
        selector: "media",
        listConfigs: {
          fileItemMedia: {
            borderRadius: "xl",
            errorClassName: "w-24", // 与上传区域宽度一致，保证对齐
          },
        },
        selectorConfigs: {
          media: {
            borderRadius: "xl",
          },
        },
      }}
      accept={accept}
      upload={{
        uploadDir: uploadDir || uploadPaths.common.resource,
      }}
      context={{
        initialFiles,
        callbacks: {
          onSuccess: handleUploadSuccess,
          onRemove: handleRemove,
          onValidationFailed: handleValidationFailed,
        },
      }}
    />
  );
});

/**
 * 单个资源单元格组件 - 优化渲染性能
 */
export const AssetCell = memo(function AssetCell({
  field,
  assetType,
  mode,
  onAssetUpdate,
}: {
  field: MediaAssetField;
  assetType: MediaAssetResourceType;
  mode: MediaAssetMode;
  /**
   * 资源更新回调
   * @param fieldId   当前字段 ID（区分同一行的不同 asset 字段）
   * @param type      资源类型，如 image/gif/mp4
   * @param asset     更新后的资源对象，删除或验证失败时为空
   * @param hasError  是否存在校验/上传错误
   */
  onAssetUpdate: (
    fieldId: string,
    type: MediaAssetResourceType,
    asset?: Asset,
    hasError?: boolean,
  ) => void;
}) {
  const asset = field.value?.[assetType];

  const handleUpdate = useCallback(
    (updatedAsset?: Asset) => {
      onAssetUpdate(field.id, assetType, updatedAsset);
    },
    [field.id, assetType, onAssetUpdate],
  );

  /**
   * 层级3（最内层）错误状态回调
   *
   * 这一层位于单个上传组件内部，是“错误冒泡链”的起点：
   * Upload 组件 -> uploaderCallbacks -> MediaAssetContent.handleAssetUpdate -> EditableCellMediaAsset.hasError
   *
   * 设计要点：
   * - onSuccess/onRemove 代表“无错误”，需要显式把错误标记为 false，避免旧的错误状态残留
   * - onValidationFailed 代表“有错误”，标记 true
   * - 这里只处理错误标记，不负责写入文件数据；数据更新由 handleUpdate 与上层 onAssetUpdate 负责
   */
  const uploaderCallbacks = useMemo<UploadCallbacks>(
    () => ({
      onSuccess: () => {
        // 上传成功，清除错误状态
        onAssetUpdate(field.id, assetType, undefined, false);
      },
      onRemove: () => {
        // 删除文件，清除错误状态
        onAssetUpdate(field.id, assetType, undefined, false);
      },
      onValidationFailed: () => {
        // 验证失败，设置错误状态
        onAssetUpdate(field.id, assetType, undefined, true);
      },
    }),
    [field.id, assetType, onAssetUpdate],
  );

  return mode === "edit" ? (
    <AssetEditor
      key={asset?.url}
      asset={asset}
      assetType={assetType}
      presetLabelKeys={field.presetLabelKeys as PresetLabelKey[]}
      uploadDir={field.dir}
      onUpdate={handleUpdate}
      callbacks={uploaderCallbacks}
    />
  ) : (
    <AssetViewer asset={asset} />
  );
});
