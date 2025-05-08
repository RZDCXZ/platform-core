"use client";

import { capabilitiesOptions, Product } from "@/features/product";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellSelect,
  UpdateFieldDto,
} from "@repo/ui/data-table";
import { editProductSchema } from "./schema";
import { Button } from "@repo/ui/button";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { Trash } from "@repo/ui/icons";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";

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
  columnHelper.accessor("id", {
    header: "产品 ID",
    cell: ({ cell }) => <span>{cell.getValue()}</span>,
  }),
  columnHelper.accessor("name", {
    header: "产品名",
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
  columnHelper.accessor("model", {
    header: "产品代号",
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
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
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
      />
    ),
  }),
  columnHelper.accessor("themeCssColor", {
    header: "主题颜色",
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
    size: 180,
    cell: ({ row, table }) => (
      <EditableCellSelect
        columnId="capatibilities"
        editorProps={{
          options: capabilitiesOptions,
          className: "w-full !min-w-24",
          placeholder: "请选择功能列表",
          menuPosition: "fixed",
          isMulti: true,
          canCreate: true,
        }}
        rowIndex={row.index}
        schema={editProductSchema.shape.capabilities}
        table={table}
        updateField={handleUpdate}
        value={row.original.capatibilities}
      />
    ),
  }),
  columnHelper.accessor("media", {
    header: "多媒体资源",
    cell: ({ row, table }) => {
      const mediaAssets = [
        {
          label: "聚焦图标",
          field: "focusIcon",
          mediaAssets: row.original.media?.focusIcon || {},
        },
        {
          label: "图标",
          field: "icon",
          mediaAssets: row.original.media?.icon || {},
        },
        {
          label: "灰色图标",
          field: "greyIcon",
          mediaAssets: row.original.media?.greyIcon || {},
        },
        {
          label: "正面",
          field: "portrait",
          mediaAssets: row.original.media?.portrait || {},
        },
        {
          label: "45°角",
          field: "portraitAlt",
          mediaAssets: row.original.media?.portraitAlt || {},
        },
        {
          label: "配对",
          field: "pairing",
          mediaAssets: row.original.media?.pairing || {},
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
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Button
                aria-label="Dummy delete partner"
                className="!text-error/70 hover:!bg-error/20"
                color="ghost"
                data-cy="partner-delete-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
                shape="square"
                size="sm"
              >
                <Trash size={16} />
              </Button>
            </div>
          ),
        }),
      ]
    : []),
];
