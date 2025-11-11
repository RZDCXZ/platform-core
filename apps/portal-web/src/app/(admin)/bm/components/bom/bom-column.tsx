import { Trash2 } from "lucide-react";
import { useCallback } from "react";

import { deleteMaterialBomItemAction } from "@/app/(admin)/bm/action";
import { useBom } from "@/app/(admin)/bm/components/use-bom";
import { useMaterial } from "@/app/(admin)/bm/context";
import { editBomSchema } from "@/app/(admin)/bm/schema";
import {
  createColumnHelper,
  EditableCellInput,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { FilePreview } from "@/components/file-preview";
import { TextTruncate } from "@/components/text-truncate";
import { type BomItem } from "@/features/material";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

const columnHelper = createColumnHelper<BomItem>();

export const useBomColumns = ({
  canDelete,
  archived = false,
}: {
  canDelete: boolean;
  archived?: boolean;
}) => {
  const { currentMaterial, setCurrentMaterial } = useMaterial();
  const { handleUpdateBom } = useBom();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = useCallback(
    async (bomItem: BomItem) => {
      if (!currentMaterial) return;
      try {
        await confirm({
          title: "确认删除",
          description: `您即将删除子物料 ${bomItem.material.name}。您确定要继续吗？`,
          onConfirm: async () => {
            const res = await deleteMaterialBomItemAction(
              currentMaterial.id,
              bomItem.material.id,
            );
            if (res.success) {
              const updatedBom =
                currentMaterial.bom?.filter(
                  (item) => item.material.id !== bomItem.material.id,
                ) || [];
              setCurrentMaterial({
                ...currentMaterial,
                bom: updatedBom,
              });
              toaster.success("子物料删除成功");
            } else {
              toaster.error(res.message || "子物料删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, currentMaterial, setCurrentMaterial, toaster],
  );

  return [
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
                  handler: handleDelete,
                },
              ];
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
