"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  type ColumnDef,
  DataTable,
  EditableCellCustomForm,
} from "@repo/ui/data-table";
import { Description, DescriptionContent } from "@repo/ui/description";
import { FilePreview } from "@repo/ui/file-preview";
import { type UploadFile } from "@repo/ui/file-upload";
import { Check } from "@repo/ui/icons";
import { type Control, useForm, type UseFormSetValue } from "react-hook-form";
import { type z } from "zod";

import { FormContainer, FormItem, FormLayout } from "@/components/edit-form";
import type { Asset, MediaAssets } from "@/features/character/types";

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

// 媒体资源字段名称类型
export type MediaAssetFieldName = `${string}.${MediaAssetResourceType}`;

export interface MediaAssetField {
  readonly type: string;
  readonly field: string;
}

// 定义统一的媒体资源数据类型 (用于表格显示)
export interface MediaAssetData {
  type: string;
  field: string;
  image?: Asset;
  mp4?: Asset;
  riv?: Asset;
  gif?: Asset;
}

// 定义媒体资源编辑的 schema 类型
export type MediaAssetsSchema = z.ZodObject<
  Record<
    string,
    z.ZodOptional<
      z.ZodObject<{
        image?: z.ZodOptional<
          z.ZodObject<{
            url: z.ZodString;
            mimeType: z.ZodString;
          }>
        >;
        mp4?: z.ZodOptional<
          z.ZodObject<{
            url: z.ZodString;
            mimeType: z.ZodString;
          }>
        >;
        riv?: z.ZodOptional<
          z.ZodObject<{
            url: z.ZodString;
            mimeType: z.ZodString;
          }>
        >;
        gif?: z.ZodOptional<
          z.ZodObject<{
            url: z.ZodString;
            mimeType: z.ZodString;
          }>
        >;
      }>
    >
  >
>;

export type MediaAssetsFormData = Partial<
  Record<
    string,
    Partial<Record<MediaAssetResourceType, { url: string; mimeType: string }>>
  >
>;

// 将表单数据转换为媒体资源类型
export const formDataToMediaAssets = (
  schema: MediaAssetsSchema,
  data: MediaAssetsFormData,
): MediaAssetsRecord => {
  const result: MediaAssetsRecord = {};
  const fields = Object.keys(schema.shape);

  fields.forEach((field) => {
    if (data[field]) {
      const fieldData: MediaAssets = {};

      MEDIA_ASSET_RESOURCE_TYPES.forEach((type) => {
        const assetData = data[field]?.[type];
        if (assetData?.url !== undefined) {
          fieldData[type] = {
            url: assetData.url,
            mimeType: assetData.mimeType,
          };
        }
      });

      if (Object.keys(fieldData).length > 0) {
        result[field] = fieldData;
      }
    }
  });

  return result;
};

// 将媒体资源类型转换为表单数据
export const mediaAssetsToFormData = (
  schema: MediaAssetsSchema,
  mediaAssets?: MediaAssetsRecord,
): MediaAssetsFormData => {
  if (!mediaAssets) return {};
  const result: MediaAssetsFormData = {};
  const fields = Object.keys(schema.shape);

  fields.forEach((field) => {
    const fieldAssets = mediaAssets[field];

    if (fieldAssets) {
      // 直接构建结果对象
      const assetMap: Partial<
        Record<MediaAssetResourceType, { url: string; mimeType: string }>
      > = {};

      // 遍历所有资源类型
      MEDIA_ASSET_RESOURCE_TYPES.forEach((type) => {
        const asset = fieldAssets[type];
        if (asset?.url) {
          assetMap[type] = {
            url: asset.url,
            mimeType: asset.mimeType || "",
          };
        }
      });

      // 只有当有数据时才添加到结果
      if (Object.keys(assetMap).length > 0) {
        result[field] = assetMap;
      }
    }
  });

  return result;
};

// 检查字段是否有任意资源
const hasAnyAsset = (
  field: string,
  mediaAssets?: MediaAssetsRecord,
): boolean => {
  if (!mediaAssets) return false;
  return MEDIA_ASSET_RESOURCE_TYPES.some((type) =>
    Boolean(mediaAssets[field]?.[type]?.url),
  );
};

// 通用媒体单元格组件
function MediaCell({
  row,
  control,
  setValue,
  mediaAssets,
  dir,
  assetType,
  accept,
  allowedResourceTypes,
  className,
}: {
  row: { original: MediaAssetField };
  control: Control<MediaAssetsFormData>;
  setValue: UseFormSetValue<MediaAssetsFormData>;
  mediaAssets?: MediaAssetsRecord;
  dir: string;
  assetType: MediaAssetResourceType;
  accept: string;
  allowedResourceTypes: ResourceSelectType[];
  className?: string;
}): React.ReactNode {
  const getDefaultFiles = (): string[] => {
    const field = row.original.field;
    return mediaAssets?.[field]?.[assetType]?.url
      ? [mediaAssets[field][assetType].url]
      : [];
  };

  const fieldName = `${row.original.field}.${assetType}`;

  const handleUploadResult = (file: UploadFile[]) => {
    if (file.length > 0) {
      const uploadedFile = file[0];
      const { url, mimeType } = uploadedFile;

      // 获取当前字段的其它资源值
      const currentValue = control._formValues[row.original.field] as Partial<
        Record<MediaAssetResourceType, { url: string; mimeType: string }>
      >;

      // 更新特定资源类型，保留其他类型
      setValue(row.original.field, {
        ...currentValue, // 保留现有的其它资源类型
        [assetType]: {
          // 更新当前上传的资源类型
          url,
          mimeType,
        },
      });
    }
  };

  return (
    <FormItem className="m-0">
      <FormUploadWithResource
        accept={accept}
        allowedResourceTypes={allowedResourceTypes}
        className={className}
        control={control}
        defaultFiles={getDefaultFiles()}
        dir={dir}
        listType="media"
        mode="media"
        name={fieldName}
        onUploadResult={handleUploadResult}
      />
    </FormItem>
  );
}

// 定义表格列配置
export const getMediaAssetsColumns = (
  control: Control<MediaAssetsFormData>,
  setValue: UseFormSetValue<MediaAssetsFormData>,
  mediaAssets?: MediaAssetsRecord,
  dir = "portal/character",
): ColumnDef<MediaAssetField>[] => [
  {
    accessorKey: "type",
    header: "",
    cell: ({ row }) => <div className="font-medium">{row.original.type}</div>,
  },
  {
    accessorKey: "image",
    header: "图片",
    cell: ({ row }) => (
      <MediaCell
        accept="image/*"
        allowedResourceTypes={["image/"]}
        assetType="image"
        className="!gap-0"
        control={control}
        dir={dir}
        mediaAssets={mediaAssets}
        row={row}
        setValue={setValue}
      />
    ),
  },
  {
    accessorKey: "gif",
    header: "GIF",
    cell: ({ row }) => (
      <MediaCell
        accept="image/gif"
        allowedResourceTypes={["image/"]}
        assetType="gif"
        className="!gap-0"
        control={control}
        dir={dir}
        mediaAssets={mediaAssets}
        row={row}
        setValue={setValue}
      />
    ),
  },
  {
    accessorKey: "riv",
    header: "RIV",
    cell: ({ row }) => (
      <MediaCell
        accept=".riv"
        allowedResourceTypes={["riv/"]}
        assetType="riv"
        className="!gap-0"
        control={control}
        dir={dir}
        mediaAssets={mediaAssets}
        row={row}
        setValue={setValue}
      />
    ),
  },
  {
    accessorKey: "mp4",
    header: "视频",
    cell: ({ row }) => (
      <MediaCell
        accept="video/*"
        allowedResourceTypes={["video/"]}
        assetType="mp4"
        className="!gap-0"
        control={control}
        dir={dir}
        mediaAssets={mediaAssets}
        row={row}
        setValue={setValue}
      />
    ),
  },
  {
    accessorKey: "filled",
    header: "已填",
    cell: ({ row }) => {
      const field = row.original.field;
      return hasAnyAsset(field, mediaAssets) ? <Check size={20} /> : null;
    },
  },
];

// 媒体资源编辑单元格组件
export function MediaAssetsEditCell<T = MediaAssetsRecord>({
  id,
  mediaAssets,
  onUpdate,
  dir = "portal/",
  schema,
  fields,
}: {
  id: string;
  mediaAssets?: T;
  onUpdate?: (data: { id: string; mediaAssets: T }) => void;
  dir?: string;
  schema: MediaAssetsSchema;
  fields: MediaAssetField[];
}) {
  const mediaAssetsRecord = mediaAssets as MediaAssetsRecord;

  const { handleSubmit, control, reset, formState, setValue } = useForm({
    resolver: zodResolver(schema),
    defaultValues: mediaAssetsToFormData(schema, mediaAssetsRecord),
  });

  const handleUpdate = async () => {
    await handleSubmit((data) => {
      onUpdate?.({
        id,
        mediaAssets: formDataToMediaAssets(schema, data) as T,
      });
    })();
  };

  const columns = getMediaAssetsColumns(
    control,
    setValue,
    mediaAssetsRecord,
    dir,
  );

  return (
    <EditableCellCustomForm
      onEdit={reset}
      onSubmit={async () => {
        await handleUpdate();
        return formState.isValid;
      }}
      renderEdit={() => (
        <FormLayout>
          <FormContainer>
            <DataTable columns={columns} data={fields} showPagination={false} />
          </FormContainer>
        </FormLayout>
      )}
      renderView={() => (
        <MediaAssetsView fields={fields} mediaAssets={mediaAssetsRecord} />
      )}
      title="多媒体资源"
    />
  );
}

// 渲染资源预览的通用函数
const renderAsset = (asset?: Asset) => {
  if (!asset?.url) {
    return <span className="text-black/35">无</span>;
  }
  return <FilePreview file={asset.url} />;
};

// 定义查看模式的表格列配置
const mediaAssetViewColumns: ColumnDef<MediaAssetData>[] = [
  {
    accessorKey: "type",
    header: "",
    cell: ({ row }) => <div className="font-medium">{row.original.type}</div>,
  },
  {
    accessorKey: "image",
    header: "图片",
    cell: ({ row }) => renderAsset(row.original.image),
  },
  {
    accessorKey: "gif",
    header: "GIF",
    cell: ({ row }) => renderAsset(row.original.gif),
  },
  {
    accessorKey: "riv",
    header: "RIV",
    cell: ({ row }) => renderAsset(row.original.riv),
  },
  {
    accessorKey: "mp4",
    header: "视频",
    cell: ({ row }) => renderAsset(row.original.mp4),
  },
  {
    accessorKey: "filled",
    header: "已填",
    cell: ({ row }) => {
      const hasData = Boolean(
        row.original.image?.url ||
          row.original.mp4?.url ||
          row.original.riv?.url ||
          row.original.gif?.url,
      );
      return hasData ? <Check size={20} /> : null;
    },
  },
];

// 媒体资源查看组件
export function MediaAssetsView<T = MediaAssetsRecord>({
  mediaAssets,
  fields,
}: {
  mediaAssets?: T;
  fields: MediaAssetField[];
}) {
  const mediaAssetsRecord = mediaAssets as MediaAssetsRecord;

  const data: MediaAssetData[] = fields.map((field) => ({
    type: field.type,
    field: field.field,
    image: mediaAssetsRecord?.[field.field]?.image,
    mp4: mediaAssetsRecord?.[field.field]?.mp4,
    riv: mediaAssetsRecord?.[field.field]?.riv,
    gif: mediaAssetsRecord?.[field.field]?.gif,
  }));

  return (
    <Description>
      <DescriptionContent>
        <DataTable
          columns={mediaAssetViewColumns}
          data={data}
          showPagination={false}
        />
      </DescriptionContent>
    </Description>
  );
}
