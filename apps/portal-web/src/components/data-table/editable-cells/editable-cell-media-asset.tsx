"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Eye, PenLine } from "lucide-react";
import React, { useState, useMemo, useCallback, useEffect } from "react";

import { EditableCellProps } from "@/components/data-table/types";
import { BaseDialog } from "@/components/dialog";
import { FileThumbnail } from "@/components/file-viewer";
import { ResourceUploader } from "@/components/reource-uploader";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Asset, MediaAssets, PresetLabelKey } from "@/features";
import { MediaAssetResourceType } from "@/features/common/media-asset/type";

/**
 * 媒体资源字段定义
 */
interface MediaAssetField {
  label: string;
  id: string;
  value?: MediaAssets;
  dir?: string;
  presetLabelKeys?: string[];
}

type MediaAssetMode = "view" | "edit";

/**
 * 媒体资源内容组件属性
 */
interface MediaAssetContentProps {
  fields: MediaAssetField[];
  mode: MediaAssetMode;
  onUpdate?: (mediaAssets: Record<string, MediaAssets>) => void;
}

/**
 * 检查媒体资源是否包含任意类型的资源
 */
export const hasAnyAsset = (mediaAssets?: MediaAssets): boolean => {
  if (!mediaAssets) return false;

  return Boolean(
    mediaAssets.image?.url ||
      mediaAssets.mp4?.url ||
      mediaAssets.riv?.url ||
      mediaAssets.gif?.url,
  );
};

/**
 * 资源预览组件 - 用于查看模式下显示媒体资源缩略图
 */
function AssetViewer({ asset }: { asset?: Asset }) {
  if (!asset?.url) {
    return (
      <div className="text-foreground/35 flex size-[56px] items-center justify-center">
        无
      </div>
    );
  }
  return <FileThumbnail fileUrl={asset.url} type={asset.mimeType} />;
}

/**
 * 资源编辑组件 - 用于编辑模式下的媒体资源上传和管理
 */
function AssetEditor({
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
        return "image/jpeg,image/jpg,image/png,image/webp,image/bmp,image/tiff";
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
    (result: { url?: string; type?: string }) => {
      if (result.url) {
        onUpdate?.({
          url: result.url,
          mimeType: result.type || "",
          settings: asset?.settings || "",
        });
      }
    },
    [asset?.settings, onUpdate]
  );

  const handleRemove = useCallback(() => {
    onUpdate?.(undefined);
  }, [onUpdate]);

  return (
    <ResourceUploader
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
      }}
      accept={accept}
      upload={{
        uploadDir: uploadDir || uploadPaths.common.resource,
      }}
      context={{
        initialFiles: asset?.url ? [asset.url] : [],
        callbacks: {
          onSuccess: handleUploadSuccess,
          onUrlAdd: handleUploadSuccess,
          onRemove: handleRemove,
        },
      }}
      className="size-24"
      maxFiles={1}
    />
  );
}

/**
 * 媒体资源内容主组件 - 渲染媒体资源的表格视图
 * 支持查看和编辑两种模式
 */
export function MediaAssetContent({
  fields,
  mode,
  onUpdate,
}: MediaAssetContentProps) {
  const [localFields, setLocalFields] = useState<MediaAssetField[]>(fields);

  // 同步外部字段变化
  useEffect(() => {
    setLocalFields(fields);
  }, [fields]);

  const handleAssetUpdate = useCallback(
    (fieldId: string, type: MediaAssetResourceType, asset?: Asset) => {
      const updatedFields = localFields.map((field) => {
        if (field.id === fieldId) {
          const updatedMediaAssets: MediaAssets = {
            ...field.value,
            [type]: asset,
          };

          // 如果 asset 为 undefined，则删除该字段
          if (!asset) {
            delete updatedMediaAssets[type];
          }

          return { ...field, value: updatedMediaAssets };
        }
        return field;
      });

      setLocalFields(updatedFields);

      // 构建完整的 mediaAssets 对象
      const mediaAssets: Record<string, MediaAssets> = {};
      updatedFields.forEach(field => {
        if (field.value) {
          mediaAssets[field.id] = field.value;
        }
      });

      onUpdate?.(mediaAssets);
    },
    [localFields, onUpdate]
  );

  const renderAssetCell = useCallback(
    (field: MediaAssetField, assetType: MediaAssetResourceType) => {
      const asset = field.value?.[assetType];

      return mode === "edit" ? (
        <AssetEditor
          asset={asset}
          assetType={assetType}
          presetLabelKeys={field.presetLabelKeys as PresetLabelKey[]}
          uploadDir={field.dir}
          onUpdate={(updatedAsset) => handleAssetUpdate(field.id, assetType, updatedAsset)}
        />
      ) : (
        <AssetViewer asset={asset} />
      );
    },
    [mode, handleAssetUpdate]
  );

  return (
    <div className="w-full">
      <div className="border-border text-foreground/60 grid grid-cols-6 gap-4 border-b-[0.5px] border-t-[0.5px] bg-transparent py-4 text-sm font-medium leading-5">
        <div className="col-span-1" />
        <div className="col-span-1 text-center">图片</div>
        <div className="col-span-1 text-center">GIF</div>
        <div className="col-span-1 text-center">RIV</div>
        <div className="col-span-1 text-center">视频</div>
        <div className="col-span-1 text-center">已填</div>
      </div>
      {localFields.map((field) => (
        <div key={field.id} className="grid grid-cols-6 gap-4 border-b py-3">
          <div className="col-span-1 flex items-center justify-center text-sm font-normal leading-5">
            {field.label}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAssetCell(field, "image")}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAssetCell(field, "gif")}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAssetCell(field, "riv")}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAssetCell(field, "mp4")}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {hasAnyAsset(field.value) ? <Check size={20} /> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * 可编辑单元格媒体资源属性
 */
interface EditableCellMediaAssetProps
  extends Omit<EditableCellProps, "schema" | "value"> {
  value: MediaAssetField[];
  canView?: boolean;
  title?: string;
}

/**
 * 可编辑媒体资源单元格组件
 * 提供查看和编辑媒体资源的弹窗界面
 */
export function EditableCellMediaAsset({
  columnId,
  rowIndex,
  value,
  table,
  updateField,
  canView,
  title = "媒体资源",
}: EditableCellMediaAssetProps) {
  const [mode, setMode] = useState<MediaAssetMode | null>(null);
  const [pendingUpdates, setPendingUpdates] = useState<Record<string, MediaAssets> | null>(null);
  const disableEdit = table?.options.meta?.context.disableEdit;
  const [loading, setLoading] = useState<boolean>(false);

  const handleFieldUpdate = useCallback(
    (mediaAssets: Record<string, MediaAssets>) => {
      // 只在编辑模式下暂存更新
      if (mode === "edit") {
        setPendingUpdates(mediaAssets);
      }
    },
    [mode]
  );

  const openModal = useCallback((modalMode: MediaAssetMode) => {
    setMode(modalMode);
    setPendingUpdates(null); // 重置暂存的更新
  }, []);

  const closeModal = useCallback(() => {
    setMode(null);
    setPendingUpdates(null);
  }, []);

  const handleConfirm = useCallback(async () => {
    if (pendingUpdates) {
      // 确认时应用暂存的更新
      setLoading(true);
      await updateField({
        rowIndex,
        columnId,
        value: pendingUpdates,
      });
      setLoading(false);
    }
    closeModal();
  }, [pendingUpdates, updateField, rowIndex, columnId, closeModal]);

  return (
    <>
      <div className="size-full">
        <div className="flex items-center justify-start gap-1">
          {canView && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => openModal("view")}>
                  <Eye size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>查看</TooltipContent>
            </Tooltip>
          )}

          {!disableEdit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => openModal("edit")}>
                  <PenLine size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>编辑</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>
      {mode && (
        <BaseDialog
          title={title}
          open={mode !== null}
          onOpenChange={(open) => {
            if (!open) {
              closeModal();
            }
          }}
          classNames={{ content: "w-[800px]! max-w-[800px]! max-h-[90vh] overflow-y-auto px-0 pb-3" }}
          buttons={{
            showCancel: mode === "edit",
            showConfirm: mode === "edit",
            onConfirm: handleConfirm,
            confirmLoading: loading,
          }}
        >
          <MediaAssetContent
            mode={mode}
            fields={value}
            onUpdate={mode === "edit" ? handleFieldUpdate : undefined}
          />
        </BaseDialog>
      )}
    </>
  );
}
