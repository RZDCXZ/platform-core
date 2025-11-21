"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { memo, useCallback, useMemo } from "react";

import { FileThumbnail } from "@/components/file-viewer";
import { ResourceUploader } from "@/components/reource-uploader";
import { UploadFileInfo } from "@/components/uploader";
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
  return <FileThumbnail className="rounded-xl" fileUrl={asset.url} type={asset.mimeType} />;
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
}: {
  asset?: Asset;
  assetType: MediaAssetResourceType;
  presetLabelKeys?: PresetLabelKey[];
  uploadDir?: string;
  onUpdate?: (data?: Asset) => void;
}) {
  const accept = useMemo(() => {
    switch (assetType) {
      case "image":
        return ["image/jpeg","image/jpg","image/png","image/webp","image/bmp","image/tiff"];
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
          settings: fileInfo.metadata?.settings as string || "",
        });
      }
    },
    [onUpdate]
  );

  const handleRemove = useCallback(() => {
    onUpdate?.(undefined);
  }, [onUpdate]);

  const initialFiles = useMemo(() => {
    if (!asset?.url) {
      return [];
    }
    return [{
      url: asset.url,
      type: asset.mimeType,
      metadata: {
        settings: asset.settings,
      },
    }];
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
          }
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
          onValidationFailed: (fileInfo, error) => {
            console.warn(
              `File validation failed for ${fileInfo.name}: ${error}`
            );
          },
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
  onAssetUpdate: (fieldId: string, type: MediaAssetResourceType, asset?: Asset) => void;
}) {
  const asset = field.value?.[assetType];

  const handleUpdate = useCallback(
    (updatedAsset?: Asset) => {
      onAssetUpdate(field.id, assetType, updatedAsset);
    },
    [field.id, assetType, onAssetUpdate]
  );

  return mode === "edit" ? (
    <AssetEditor
      key={asset?.url}
      asset={asset}
      assetType={assetType}
      presetLabelKeys={field.presetLabelKeys as PresetLabelKey[]}
      uploadDir={field.dir}
      onUpdate={handleUpdate}
    />
  ) : (
    <AssetViewer asset={asset} />
  );
});
