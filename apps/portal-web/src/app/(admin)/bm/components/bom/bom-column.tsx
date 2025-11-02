import { Trash2 } from "lucide-react";

import { editBomSchema } from "@/app/(admin)/bm/schema";
import {
  createColumnHelper,
  EditableCellInput,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import { TextTruncate } from "@/components/text-truncate";
import { type BomItem } from "@/features/material";
import { permissions } from "@/lib/route";

const columnHelper = createColumnHelper<BomItem>();

export const getBomColumns = (
  {
    canDelete,
    archived = false,
  }: {
    canDelete: boolean;
    archived?: boolean;
  },
  showDeleteConfirm: (bomItem: BomItem) => void = () => {},
  handleUpdateBom: (
    bomItem: BomItem,
    columnId: string,
    value: unknown,
  ) => Promise<void> = async () => {},
) => [
  columnHelper.accessor("material.picture", {
    header: "图片",
    minSize: 84,
    maxSize: 84,
    cell: ({ row }) => {
      const picture = row.original.material.picture;
      return picture ? (
        <FilePreview file={picture} className="h-11 w-11 rounded" />
      ) : (
        <div className="bg-muted flex h-11 w-11 items-center justify-center rounded text-xs">
          暂无
        </div>
      );
    },
  }),
  columnHelper.accessor("material.name", {
    header: "名称",
    minSize: 200,
    maxSize: 200,
    cell: ({ cell }) => <TextTruncate lines={1} text={cell.getValue()} />,
  }),
  columnHelper.accessor("material.code", {
    header: "物料号",
    minSize: 200,
    maxSize: 200,
    cell: ({ cell }) => <div>{cell.getValue()}</div>,
  }),
  columnHelper.accessor("quantity", {
    header: "数量",
    minSize: 120,
    maxSize: 120,
    meta: { inlineEditing: !archived },
    cell: ({ cell, row, table }) =>
      archived ? (
        <div>{cell.getValue()}</div>
      ) : (
        <div className="relative">
          <EditableCellInput
            columnId="quantity"
            onlyNumber
            rowIndex={row.index}
            schema={editBomSchema.shape.quantity}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateBom(row.original, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={String(cell.getValue() || "")}
          />
        </div>
      ),
  }),
  ...(canDelete && !archived
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          meta: { fixed: "right" },
          cell: ({ row }) => {
            const actions: TableAction<BomItem>[] = [
              {
                type: "button",
                label: "删除",
                icon: Trash2,
                className: "text-error/70!",
                permissions: [permissions.bm.material.edit],
                handler: (bomItem: BomItem) => {
                  showDeleteConfirm(bomItem);
                },
              },
            ];
            return <TableActions actions={actions} data={row.original} />;
          },
        }),
      ]
    : []),
];
