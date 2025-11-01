"use client";

import { useMemo } from "react";

import { useBom } from "@/app/(admin)/bm/components/use-bom";
import { useMaterial } from "@/app/(admin)/bm/context";
import { ControlledDataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { getBomColumns } from "./bom-column";

export function BomTable() {
  const { boms, showDeleteConfirm, handleUpdateBom } = useBom();
  const { archived } = useMaterial();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.bm.material.edit],
  });

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.bm.material.edit],
  });

  const columns = useMemo(
    () =>
      getBomColumns(
        { canDelete, archived },
        showDeleteConfirm,
        handleUpdateBom,
      ),
    [canDelete, archived, showDeleteConfirm, handleUpdateBom],
  );

  return (
    <div className="flex-1 overflow-auto px-4">
      <ControlledDataTable
        className="bg-card border-border h-full rounded-lg border-[0.5px]"
        columns={columns}
        data={boms}
        tableScroll={false}
        showPagination={false}
        context={{ disableEdit: archived ? true : !canEdit }}
      />
    </div>
  );
}
