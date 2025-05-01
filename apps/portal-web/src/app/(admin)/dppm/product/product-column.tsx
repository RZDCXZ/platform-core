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
    cell: ({ row }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editProductSchema.shape.name}
        updateField={handleUpdate}
        value={row.original.name}
      />
    ),
  }),
  columnHelper.accessor("model", {
    header: "产品代号",
    cell: ({ row }) => (
      <EditableCellInput
        columnId="model"
        rowIndex={row.index}
        schema={editProductSchema.shape.model}
        updateField={handleUpdate}
        value={row.original.model || ""}
      />
    ),
  }),
  columnHelper.accessor("sku", {
    header: "SKU",
    cell: ({ row }) => (
      <EditableCellInput
        columnId="sku"
        rowIndex={row.index}
        schema={editProductSchema.shape.sku}
        updateField={handleUpdate}
        value={row.original.sku}
      />
    ),
  }),
  columnHelper.accessor("barcode", {
    header: "条码",
    cell: ({ row }) => (
      <EditableCellInput
        columnId="barcode"
        rowIndex={row.index}
        schema={editProductSchema.shape.barcode}
        updateField={handleUpdate}
        value={row.original.barcode || ""}
      />
    ),
  }),
  columnHelper.accessor("picture", {
    header: "缩略图",
    cell: ({ row }) => (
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
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor("themeCssColor", {
    header: "主题颜色",
    cell: ({ row }) => (
      <EditableCellColorPicker
        columnId="themeCssColor"
        rowIndex={row.index}
        schema={editProductSchema.shape.themeCssColor}
        updateField={handleUpdate}
        value={row.original.themeCssColor || ""}
      />
    ),
  }),
  columnHelper.accessor("capatibilities", {
    header: "功能列表",
    size: 180,
    cell: ({ row }) => (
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
        updateField={handleUpdate}
        value={row.original.capatibilities}
      />
    ),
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
