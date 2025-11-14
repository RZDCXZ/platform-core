/**
 * 媒体资源内容主组件 - 渲染媒体资源的表格视图
 * 支持查看和编辑两种模式
 */

import { Check } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { MediaAssets } from "@/features";
import { Asset, MediaAssetResourceType } from "@/features/common/media-asset/type";

import { AssetCell } from "./media-asset-cell";
import { MediaAssetField, MediaAssetMode } from "./types";
import { hasAnyAsset } from "./utils";

/**
 * 媒体资源内容组件属性
 */
interface MediaAssetContentProps {
  fields: MediaAssetField[];
  mode: MediaAssetMode;
  onUpdate?: (mediaAssets: Record<string, MediaAssets>) => void;
}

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
      setLocalFields(prevFields => {
        const newFields = prevFields.map((field) => {
          if (field.id === fieldId) {
            const currentValue = field.value || {};
            let updatedMediaAssets: MediaAssets;

            if (asset) {
              updatedMediaAssets = { ...currentValue, [type]: asset };
            } else {
              updatedMediaAssets = { ...currentValue };
              delete updatedMediaAssets[type];
            }

            return { ...field, value: updatedMediaAssets };
          }
          return field;
        });

        // 通知父组件数据变化
        if (mode === "edit" && onUpdate) {
          const mediaAssets: Record<string, MediaAssets> = {};
          newFields.forEach(field => {
            const hasAnyValidAsset = field.value && Object.values(field.value).some(
              asset => asset && asset.url
            );

            if (hasAnyValidAsset) {
              mediaAssets[field.id] = field.value!;
            } else {
              mediaAssets[field.id] = {};
            }
          });
          onUpdate(mediaAssets);
        }

        return newFields;
      });
    },
    [mode, onUpdate]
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
            <AssetCell field={field} assetType="image" mode={mode} onAssetUpdate={handleAssetUpdate} />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            <AssetCell field={field} assetType="gif" mode={mode} onAssetUpdate={handleAssetUpdate} />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            <AssetCell field={field} assetType="riv" mode={mode} onAssetUpdate={handleAssetUpdate} />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            <AssetCell field={field} assetType="mp4" mode={mode} onAssetUpdate={handleAssetUpdate} />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {hasAnyAsset(field.value) ? <Check size={20} /> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
