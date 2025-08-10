"use client";

import { Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellCombobox,
  EditableCellInput,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import { capabilitiesOptions, type Product } from "@/features/product";
import { PresetLabelKey } from "@/features/resource-label";

import { editProductSchema } from "./schema";

const columnHelper = createColumnHelper<Product>();

export const getProductColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}) => [
  columnHelper.accessor("name", {
    header: "产品名",
    size: 160,
    meta: {
      fixed: "left",
    },
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editProductSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={row.original.name}
      />
    ),
  }),
  columnHelper.accessor("id", {
    header: "产品 ID",
    size: 216,
    cell: ({ cell }) => <span>{cell.getValue()}</span>,
  }),
  columnHelper.accessor("model", {
    header: "产品代号",
    size: 160,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="model"
        rowIndex={row.index}
        schema={editProductSchema.shape.model}
        table={table}
        updateField={handleUpdate}
        value={row.original.model || ""}
      />
    ),
  }),
  columnHelper.accessor("sku", {
    header: "SKU",
    size: 160,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="sku"
        rowIndex={row.index}
        schema={editProductSchema.shape.sku}
        table={table}
        updateField={handleUpdate}
        value={row.original.sku}
      />
    ),
  }),
  columnHelper.accessor("barcode", {
    header: "条码",
    size: 184,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="barcode"
        rowIndex={row.index}
        schema={editProductSchema.shape.barcode}
        table={table}
        updateField={handleUpdate}
        value={row.original.barcode || ""}
      />
    ),
  }),
  columnHelper.accessor("picture", {
    header: "缩略图",
    size: 120,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image", "gif"]}
        columnId="picture"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.picture ? [row.original.picture] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/product",
        }}
        rowIndex={row.index}
        schema={editProductSchema.shape.picture}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
        uploadItemClassName="w-11 h-11 rounded border-0"
        uploadItemPreviewClassName="rounded"
        iconClassName="size-3"
        overlayClassName="rounded"
      />
    ),
  }),
  columnHelper.accessor("themeCssColor", {
    header: "主题颜色",
    size: 136,
    cell: ({ row, table }) => (
      <EditableCellColorPicker
        columnId="themeCssColor"
        rowIndex={row.index}
        schema={editProductSchema.shape.themeCssColor}
        table={table}
        updateField={handleUpdate}
        value={row.original.themeCssColor || ""}
      />
    ),
  }),
  columnHelper.accessor("capatibilities", {
    header: "功能列表",
    size: 420,
    cell: ({ row, table }) => (
      <EditableCellCombobox
        columnId="capatibilities"
        editorProps={{
          options: capabilitiesOptions,
          classNames: "w-full min-w-24!",
          placeholder: "请选择功能列表",
          multiple: true,
          createAble: true,
          searchAble: true,
        }}
        rowIndex={row.index}
        schema={editProductSchema.shape.capabilities}
        table={table}
        updateField={handleUpdate}
        value={row.original.capatibilities}
      />
    ),
  }),
  columnHelper.accessor("guaranteeDays", {
    header: "保修天数",
    size: 120,
    cell: ({ row, table }) => (
      <EditableCellInput
        columnId="guaranteeDays"
        onlyNumber
        rowIndex={row.index}
        schema={editProductSchema.shape.guaranteeDays}
        table={table}
        updateField={handleUpdate}
        value={row.original.guaranteeDays || ""}
      />
    ),
  }),
  columnHelper.accessor("media", {
    header: "多媒体资源",
    size: 104,
    cell: ({ row, table }) => {
      const mediaAssets = [
        {
          label: "聚焦图标",
          field: "focusIcon",
          mediaAssets: row.original.media?.focusIcon || {},
          presetLabelKeys: [PresetLabelKey.PRODUCT_FOCUS_ICON],
        },
        {
          label: "图标",
          field: "icon",
          mediaAssets: row.original.media?.icon || {},
          presetLabelKeys: [PresetLabelKey.PRODUCT_ICON],
        },
        {
          label: "灰色图标",
          field: "greyIcon",
          mediaAssets: row.original.media?.greyIcon || {},
          presetLabelKeys: [PresetLabelKey.PRODUCT_GRAY_ICON],
        },
        {
          label: "正面",
          field: "portrait",
          mediaAssets: row.original.media?.portrait || {},
          presetLabelKeys: [PresetLabelKey.PRODUCT_FRONT_VIEW],
        },
        {
          label: "45°角",
          field: "portraitAlt",
          mediaAssets: row.original.media?.portraitAlt || {},
          presetLabelKeys: [PresetLabelKey.PRODUCT_ANGLE_VIEW],
        },
        {
          label: "配对",
          field: "pairing",
          mediaAssets: row.original.media?.pairing || {},
          presetLabelKeys: [PresetLabelKey.PRODUCT_PAIRING_VIDEO],
        },
      ];

      return (
        <MediaAssetsEditCell
          columnId="media"
          dir="portal/product"
          mediaAssets={mediaAssets}
          id={row.original.id}
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              columnId: "media",
              value: data.mediaAssets,
            });
          }}
          row={row}
          table={table}
        />
      );
    },
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          size: 64,
          meta: {
            fixed: "right",
          },
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    aria-label="Dummy delete partner"
                    className="text-error/70! hover:bg-error/20!"
                    variant="ghost"
                    data-cy="partner-delete-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(row.original.id);
                    }}
                    size="sm"
                  >
                    <Trash2 size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>删除</TooltipContent>
              </Tooltip>
            </div>
          ),
        }),
      ]
    : []),
];
