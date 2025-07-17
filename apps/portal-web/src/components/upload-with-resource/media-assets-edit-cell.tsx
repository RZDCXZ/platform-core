"use client";

import { Check } from "lucide-react";
import {
  type Control,
  FormProvider,
  type Path,
  type PathValue,
  useForm,
  type UseFormSetValue,
} from "react-hook-form";

import {
  EditableCellCustomForm,
  type TableType,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import type { Asset, MediaAssets } from "@/features/character/types";
import { type PresetLabelKey } from "@/features/resource-label";

import { fileTypeMap } from "./constants";
import { FormUploadWithResource } from "./form-upload-with-resource";
import { type ResourceSelectType } from "./resource-select-modal";

export const MEDIA_ASSET_RESOURCE_TYPES = [
  "image",
  "mp4",
  "riv",
  "gif",
] as const;

export type MediaAssetResourceType =
  (typeof MEDIA_ASSET_RESOURCE_TYPES)[number];

export type MediaAssetsRecord =
  | Record<string, MediaAssets | undefined>
  | undefined;

export interface MediaAssetData {
  label: string;
  field: string;
  mediaAssets: MediaAssets;
  presetLabelKeys?: PresetLabelKey[];
}

export type MediaAssetsFormData = Partial<
  Record<
    string,
    Partial<Record<MediaAssetResourceType, { url: string; mimeType: string }>>
  >
>;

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

// 根据URL和资源类型推断mimeType
const inferMimeType = (
  url: string,
  assetType: MediaAssetResourceType,
  originalMimeType?: string,
): string => {
  // 如果已有有效的mimeType，直接使用
  if (originalMimeType && originalMimeType !== "") {
    return originalMimeType;
  }

  // 从URL扩展名推断
  const extension = url.split(".").pop()?.toLowerCase();
  if (extension && fileTypeMap[extension]) {
    return fileTypeMap[extension];
  }

  // 根据资源类型返回默认值
  switch (assetType) {
    case "image":
      return "image/jpeg";
    case "gif":
      return "image/gif";
    case "mp4":
      return "video/mp4";
    case "riv":
      return "application/rive";
    default:
      return fileTypeMap.default;
  }
};

// 渲染资源预览的通用函数
const renderAsset = (asset?: Asset) => {
  if (!asset?.url) {
    return (
      <div className="text-foreground/35 flex size-[56px] items-center justify-center">
        无
      </div>
    );
  }
  return <FilePreview file={asset.url} />;
};

// 媒体资源查看组件
export function MediaAssetsView({
  mediaAssets,
}: {
  mediaAssets: MediaAssetData[];
}) {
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
      {mediaAssets.map((item) => (
        <div key={item.field} className="grid grid-cols-6 gap-4 border-b py-3">
          <div className="col-span-1 flex items-center justify-center text-sm font-normal leading-5">
            {item.label}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAsset(item.mediaAssets.image)}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAsset(item.mediaAssets.gif)}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAsset(item.mediaAssets.riv)}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderAsset(item.mediaAssets.mp4)}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {Boolean(
              item.mediaAssets.image?.url ||
                item.mediaAssets.mp4?.url ||
                item.mediaAssets.riv?.url ||
                item.mediaAssets.gif?.url,
            ) ? (
              <Check size={20} />
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

// 媒体资源编辑组件
export function MediaAssetsEdit<T extends Record<string, MediaAssets>>({
  mediaAssets,
  control,
  setValue,
  dir,
}: {
  mediaAssets: MediaAssetData[];
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  dir: string;
}) {
  // 渲染编辑模式下的媒体单元格
  const renderEditableAsset = (
    item: MediaAssetData,
    assetType: MediaAssetResourceType,
    accept: string,
    allowedResourceTypes: ResourceSelectType[],
  ) => {
    const field = item.field;
    const defaultFiles = item.mediaAssets[assetType]?.url
      ? [item.mediaAssets[assetType].url]
      : [];

    return (
      <FormUploadWithResource
        accept={accept}
        allowedResourceTypes={allowedResourceTypes}
        className="gap-0!"
        control={control}
        defaultFiles={defaultFiles}
        dir={dir}
        listType="media"
        mode="media"
        showInfoEdit
        uploadItemClassName="size-24"
        name={`${field}.${assetType}` as Path<T>}
        hashFile
        syncResource
        presetLabelKeys={item.presetLabelKeys}
        onUploadResult={(files) => {
          if (files.length > 0) {
            const uploadedFile = files[0];
            const { url, mimeType: originalMimeType } = uploadedFile;

            // 推断正确的mimeType
            const mimeType = inferMimeType(url, assetType, originalMimeType);

            // 获取当前字段的所有值
            const formValues = { ...control._formValues };

            // 确保字段存在
            if (!formValues[field]) {
              formValues[field] = {};
            }

            // 更新特定资源类型，保留其他类型
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- 历史遗留问题
            setValue(field as Path<T>, {
              ...formValues[field],
              [assetType]: {
                url,
                mimeType,
              },
            });
          } else {
            // 当文件被删除时，移除对应的字段
            const formValues = { ...control._formValues };
            if (formValues[field]) {
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- 历史遗留问题
              const fieldValue = { ...formValues[field] } as Record<
                string,
                unknown
              >;
              // eslint-disable-next-line @typescript-eslint/no-dynamic-delete -- 需要动态删除属性
              delete fieldValue[assetType];

              // 如果字段下没有任何资源了，删除整个字段
              if (Object.keys(fieldValue).length === 0) {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- 历史遗留问题
                setValue(field as Path<T>, {} as PathValue<T, Path<T>>);
              } else {
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- 历史遗留问题
                setValue(field as Path<T>, fieldValue as PathValue<T, Path<T>>);
              }
            }
          }
        }}
        onSyncResourceInfo={(data) => {
          const { settings, mimeType } = data;
          const formValues = { ...control._formValues };
          const defaultValue = formValues[field] as MediaAssets;

          setValue(
            field as Path<T>,
            {
              ...defaultValue,
              [assetType]: {
                url: defaultValue[assetType]?.url || "",
                mimeType,
                settings,
              },
            } as PathValue<T, Path<T>>,
          );
        }}
      />
    );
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
      {mediaAssets.map((item) => (
        <div key={item.field} className="grid grid-cols-6 gap-4 border-b py-3">
          <div className="col-span-1 flex items-center justify-center text-sm font-normal leading-5">
            {item.label}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderEditableAsset(item, "image", "image/*", ["image/"])}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderEditableAsset(item, "gif", "image/gif", ["image/"])}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderEditableAsset(item, "riv", ".riv", ["riv/"])}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {renderEditableAsset(item, "mp4", "video/*", ["video/"])}
          </div>
          <div className="col-span-1 flex items-center justify-center">
            {hasAnyAsset(item.mediaAssets) ? <Check size={20} /> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

// 媒体资源编辑单元格组件
export function MediaAssetsEditCell({
  id,
  mediaAssets,
  onUpdate,
  dir = "portal/",
  row,
  table,
  columnId = "mediaAssets",
  tilte = "多媒体资源",
  hideView = false,
}: {
  id: string;
  mediaAssets: MediaAssetData[];
  onUpdate?: (data: { id: string; mediaAssets: MediaAssetsRecord }) => void;
  dir?: string;
  row: { index: number };
  table: TableType;
  columnId?: string;
  tilte?: string;
  hideView?: boolean;
}) {
  const initialValues: Record<
    string,
    Record<string, { url: string; mimeType: string; settings: string }>
  > = {};

  mediaAssets.forEach((item) => {
    const field = item.field;
    const assetData = item.mediaAssets;

    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里是为了确保 assetData 存在
    if (assetData) {
      initialValues[field] = {};

      MEDIA_ASSET_RESOURCE_TYPES.forEach((type) => {
        const asset = assetData[type];
        if (asset?.url) {
          initialValues[field][type] = {
            url: asset.url,
            mimeType: asset.mimeType || "",
            settings: asset.settings || "",
          };
        }
      });
    }
  });

  const form = useForm<
    Record<
      string,
      Record<string, { url: string; mimeType: string; settings: string }>
    >
  >({
    defaultValues: initialValues,
  });

  const handleUpdate = async () => {
    await form.handleSubmit((data) => {
      // 先更新本地表格数据
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里是为了确保 row 和 table 存在
      if (table && row) {
        table.options.meta?.updateData(row.index, columnId, data);
      }

      onUpdate?.({
        id,
        mediaAssets: data,
      });
    })();
  };

  return (
    <FormProvider {...form}>
      <EditableCellCustomForm
        onEdit={() => {
          // 重新计算当前行的 initialValues，避免使用过时的数据
          const currentInitialValues: Record<
            string,
            Record<string, { url: string; mimeType: string; settings: string }>
          > = {};

          mediaAssets.forEach((item) => {
            const field = item.field;
            const assetData = item.mediaAssets;

            currentInitialValues[field] = {};

            MEDIA_ASSET_RESOURCE_TYPES.forEach((type) => {
              const asset = assetData[type];
              if (asset?.url) {
                currentInitialValues[field][type] = {
                  url: asset.url,
                  mimeType: asset.mimeType || "",
                  settings: asset.settings || "",
                };
              }
            });
          });

          form.reset(currentInitialValues);
        }}
        table={table}
        onSubmit={async () => {
          await handleUpdate();
          return form.formState.isValid;
        }}
        renderEdit={() => (
          <MediaAssetsEdit
            mediaAssets={mediaAssets}
            control={form.control}
            setValue={form.setValue}
            dir={dir}
          />
        )}
        renderView={() => <MediaAssetsView mediaAssets={mediaAssets} />}
        title={tilte}
        hideView={hideView}
      />
    </FormProvider>
  );
}
