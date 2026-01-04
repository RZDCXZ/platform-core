"use client";

import { useCallback, useMemo } from "react";

import { deleteFigurineAction } from "@/app/(admin)/dce/character/action";
import { useFigurine } from "@/app/(admin)/dce/character/use-figurine";
import { ControlledDataTable } from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { type Figurine } from "@/features/figurine";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { getFigurineEditColumns } from "./figurine-column";

export function FigurineEditTable() {
  // 权限检查
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dce.delete],
  });
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const { handleUpdateFigurine, figurines, setFigurines } = useFigurine();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = useCallback(
    async (figurineToDelete: Figurine) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除小塑像 <b>{figurineToDelete.name}</b>。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const response = await callActionWithIntercept(
              () => deleteFigurineAction(figurineToDelete.id),
              { toast: toaster },
            );

            if (!response) return;

            if (response.success) {
              toaster.success("小塑像删除成功");
              setFigurines((pre) =>
                pre.filter((t) => t.id !== figurineToDelete.id),
              );
            } else {
              toaster.error(response.message || "小塑像删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败，请重试");
      }
    },
    [confirm, setFigurines, toaster],
  );

  const columns = useMemo(
    () =>
      getFigurineEditColumns({
        handleUpdate: handleUpdateFigurine,
        onDelete: (figurine: Figurine) => {
          handleDelete(figurine);
        },
        canDelete,
      }),
    [handleUpdateFigurine, canDelete, handleDelete],
  );

  return (
    <div className="flex-1 overflow-auto px-4">
      <ControlledDataTable
        className="bg-card border-border h-full rounded-lg border-[0.5px]"
        columns={columns}
        data={figurines}
        tableScroll={false}
        context={{ disableEdit: !canEdit }}
        showPagination={false}
      />
    </div>
  );
}
