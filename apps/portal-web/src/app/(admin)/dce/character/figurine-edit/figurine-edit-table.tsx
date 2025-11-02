"use client";

import { useMemo } from "react";

import { useFigurine } from "@/app/(admin)/dce/character/use-figurine";
import { ControlledDataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/use-permission";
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

  const { handleUpdateFigurine, showDeleteConfirm, figurines } = useFigurine();
  const columns = useMemo(
    () =>
      getFigurineEditColumns({
        handleUpdate: handleUpdateFigurine,
        onDelete: showDeleteConfirm,
        canDelete,
      }),
    [canDelete, handleUpdateFigurine, showDeleteConfirm],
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
