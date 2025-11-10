"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Check, Eye, PenLine } from "lucide-react";
import React, { useState, useMemo } from "react";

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

interface MediaAssetField {
  label: string;
  id: string;
  value?: MediaAssets;
  dir?: string;
  presetLabelKeys?: string[];
}

type MediaAssetMode = "view" | "edit";

interface MediaAssetContentProps {
  fields: MediaAssetField[];
  mode: MediaAssetMode;
  onUpdate?: (fieldId: string, value: MediaAssets) => void;
}

// 检查字段是否有任意资源
export const hasAnyAsset = (mediaAssets?: MediaAssets): boolean => {
  if (!mediaAssets) return false;

  return Boolean(
    mediaAssets.image?.url ||
      mediaAssets.mp4?.url ||
      mediaAssets.riv?.url ||
      mediaAssets.gif?.url,
  );
};

// 资源预览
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

// 资源编辑
function AssetEditor({
  asset,
  assetType,
  presetLabelKeys,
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
    if (assetType === "image") {
      return "image/jpeg,image/jpg,image/png,image/webp,image/bmp,image/tiff";
    }
    if (assetType === "gif") {
      return "image/gif";
    }
    if (assetType === "mp4") {
      return "video/*";
    }
    if (assetType === "riv") {
      return ".riv";
    }
    return "";
  }, [assetType]);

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
          onSuccess: (result) => {
            if (result.url) {
              onUpdate?.({
                url: result.url,
                mimeType: result.type,
                settings: asset?.settings,
              });
            }
          },
          onUrlAdd: (result) => {
            if (result.url) {
              onUpdate?.({
                url: result.url,
                mimeType: result.type,
                settings: asset?.settings,
              });
            }
          },
          onRemove: () => onUpdate?.(),
        },
      }}
      className="size-24"
      maxFiles={1}
    />
  );
}

export function MediaAssetContent({
  fields,
  mode,
  onUpdate,
}: MediaAssetContentProps) {
  const handleUpdate = (
    fieldId: string,
    type: MediaAssetResourceType,
    asset: Asset,
  ) => {
    console.log("Updated field:", fieldId, "type:", type, "asset:", asset);
  };
  const handleDelete = (fieldId: string, type: MediaAssetResourceType) => {
    console.log("Deleted asset for field:", fieldId, "type:", type);
  };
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
      {fields.map((field) => (
        <div key={field.id} className="grid grid-cols-6 gap-4 border-b py-3">
          <div className="col-span-1 flex items-center justify-center text-sm font-normal leading-5">
            {field.label}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {mode === "edit" ? (
              <AssetEditor
                asset={field.value?.image}
                assetType="image"
                onUpdate={(asset) => {
                  if (asset) {
                    handleUpdate(field.id, "image", asset);
                  } else {
                    handleDelete(field.id, "image");
                  }
                }}
              />
            ) : (
              <AssetViewer asset={field.value?.image} />
            )}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {mode === "edit" ? (
              <AssetEditor
                asset={field.value?.gif}
                assetType="gif"
                onUpdate={(asset) => {
                  if (asset) {
                    handleUpdate(field.id, "gif", asset);
                  } else {
                    handleDelete(field.id, "gif");
                  }
                }}
              />
            ) : (
              <AssetViewer asset={field.value?.gif} />
            )}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {mode === "edit" ? (
              <AssetEditor
                asset={field.value?.riv}
                assetType="riv"
                onUpdate={(asset) => {
                  if (asset) {
                    handleUpdate(field.id, "riv", asset);
                  } else {
                    handleDelete(field.id, "riv");
                  }
                }}
              />
            ) : (
              <AssetViewer asset={field.value?.riv} />
            )}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {mode === "edit" ? (
              <AssetEditor
                asset={field.value?.mp4}
                assetType="mp4"
                onUpdate={(asset) => {
                  if (asset) {
                    handleUpdate(field.id, "mp4", asset);
                  } else {
                    handleDelete(field.id, "mp4");
                  }
                }}
              />
            ) : (
              <AssetViewer asset={field.value?.mp4} />
            )}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {hasAnyAsset(field.value) ? <Check size={20} /> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

interface EditableCellMediaAssetProps
  extends Omit<EditableCellProps, "schema"> {
  value: MediaAssetField[];
  canView?: boolean;
  title?: string;
  onUpdate?: (fields: MediaAssetField[]) => void;
}

export function EditableCellMediaAsset({
  value,
  table,
  canView,
  title = "媒体资源",
  onUpdate,
}: EditableCellMediaAssetProps) {
  const [mode, setMode] = useState<MediaAssetMode | null>(null);
  const [localFields, setLocalFields] = useState<MediaAssetField[]>(value);
  const disableEdit = table?.options.meta?.context.disableEdit;

  const handleFieldUpdate = (fieldId: string, data: MediaAssets) => {
    const updatedFields = localFields.map((field) =>
      field.id === fieldId ? { ...field, value: data } : field,
    );
    setLocalFields(updatedFields);
    onUpdate?.(updatedFields);
  };

  return (
    <>
      <div className="size-full">
        <div className="flex items-center justify-start gap-1">
          {canView && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => setMode("view")}>
                  <Eye size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>查看</TooltipContent>
            </Tooltip>
          )}

          {!disableEdit && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" onClick={() => setMode("edit")}>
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
              setMode(null);
            }
          }}
        >
          <MediaAssetContent
            mode={mode}
            fields={localFields}
            onUpdate={handleFieldUpdate}
          />
        </BaseDialog>
      )}
    </>
  );
}
