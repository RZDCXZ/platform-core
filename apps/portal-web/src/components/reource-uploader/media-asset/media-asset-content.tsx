/**
 * 媒体资源内容主组件 - 渲染媒体资源的表格视图
 * 支持查看和编辑两种模式
 */

import { Check } from "lucide-react";
import { useCallback, useEffect, useState, useRef } from "react";

import { MediaAssets } from "@/features";
import {
  Asset,
  MediaAssetResourceType,
} from "@/features/common/media-asset/type";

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
  onErrorStateChange?: (hasError: boolean) => void;
}

export function MediaAssetContent({
  fields,
  mode,
  onUpdate,
  onErrorStateChange,
}: MediaAssetContentProps) {
  const [localFields, setLocalFields] = useState<MediaAssetField[]>(fields);

  /**
   * 错误状态管理 - 层级2（中间层）
   *
   * 使用 Map 维护所有媒体资源单元格的错误状态，key 格式为 `${fieldId}-${assetType}`
   * 由于一个字段（field）可能有多个类型（image/gif/riv/mp4）的资源，需要分别跟踪每个的错误状态
   *
   * 工作流程：
   * 1. MediaAssetCell 检测到上传失败/成功 → 调用 onAssetUpdate
   * 2. onAssetUpdate 更新 errorStatesRef 中对应条目的错误状态
   * 3. 检查所有条目中是否有任一错误 hasAnyError
   * 4. 通过 onErrorStateChange 通知上层组件更新确认按钮状态
   *
   * @example "button-1-image" -> false (表示 button-1 字段的图片上传正常)
   */
  const errorStatesRef = useRef<Map<string, boolean>>(new Map());

  // 同步外部字段变化
  useEffect(() => {
    setLocalFields(fields);
  }, [fields]);

  // 在编辑模式下，将最新的媒体资源数据同步给父组件
  useEffect(() => {
    if (mode !== "edit" || !onUpdate) {
      return;
    }

    const mediaAssets: Record<string, MediaAssets> = {};
    localFields.forEach((field) => {
      const hasAnyValidAsset =
        field.value &&
        Object.values(field.value).some((asset) => asset && asset.url);

      mediaAssets[field.id] = hasAnyValidAsset ? field.value! : {};
    });

    onUpdate(mediaAssets);
  }, [localFields, mode, onUpdate]);

  const handleAssetUpdate = useCallback(
    (
      fieldId: string,
      type: MediaAssetResourceType,
      asset?: Asset,
      hasError?: boolean,
    ) => {
      /**
       * 区分资源数据更新和错误状态更新
       *
       * hasError 参数有两个作用：
       * 1. 指示是否需要更新错误状态（undefined 表示不更新状态）
       * 2. 提供具体的错误状态值（true/false）
       *
       * 设计思路：
       * - 文件被删除时需要清除错误状态，这时 asset 为 undefined，hasError 为 false
       * - 文件上传失败时 asset 为 undefined，hasError 为 true
       * - 只有明确传递 hasError 参数时才进行错误状态更新
       */

      // 更新资源数据
      if (hasError === undefined) {
        setLocalFields((prevFields) => {
          const newFields = prevFields.map((field) => {
            if (field.id === fieldId) {
              const currentValue = field.value || {};
              let updatedMediaAssets: MediaAssets;

              if (asset) {
                // 新增或更新资源
                updatedMediaAssets = { ...currentValue, [type]: asset };
              } else {
                // 删除资源
                updatedMediaAssets = { ...currentValue };
                delete updatedMediaAssets[type];
              }

              return { ...field, value: updatedMediaAssets };
            }
            return field;
          });
          return newFields;
        });
      }

      /**
       *  更新错误状态
       *
       * 注意：即使 hasError 为 false（无错误），这里也需要更新，用于清除错误状态
       * 只有在 hasError === undefined 时才跳过错误状态更新
       */
      if (hasError !== undefined) {
        const key = `${fieldId}-${type}`; // 构建唯一标识符
        errorStatesRef.current.set(key, hasError); // 更新或添加错误状态

        /**
         * 汇总所有错误状态
         *
         * Array.from 将 Map 的所有值转换为数组
         * .some() 检查数组中是否至少有一个 true（有错误）
         * 只要任意一个上传器有错误，就禁用确认按钮
         */
        const hasAnyError = Array.from(errorStatesRef.current.values()).some(
          (v) => v,
        );

        /**
         * 通知上层组件更新确认按钮状态
         *
         * onErrorStateChange 是一个回调函数，向上传递当前是否有任何错误的状态
         * 这最终会控制模态框确认按钮的启用/禁用
         */
        onErrorStateChange?.(hasAnyError);
      }
    },
    [onErrorStateChange],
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
            <AssetCell
              field={field}
              assetType="image"
              mode={mode}
              onAssetUpdate={handleAssetUpdate}
            />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            <AssetCell
              field={field}
              assetType="gif"
              mode={mode}
              onAssetUpdate={handleAssetUpdate}
            />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            <AssetCell
              field={field}
              assetType="riv"
              mode={mode}
              onAssetUpdate={handleAssetUpdate}
            />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            <AssetCell
              field={field}
              assetType="mp4"
              mode={mode}
              onAssetUpdate={handleAssetUpdate}
            />
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {hasAnyAsset(field.value) ? <Check size={20} /> : null}
          </div>
        </div>
      ))}
    </div>
  );
}
