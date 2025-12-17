"use client";

import { useCallback } from "react";

import { useMaterial } from "@/app/(admin)/bm/context";
import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { CreateMaterialDialog } from "./create-material-dialog";
import { useMaterialColumns } from "./material-table-columns";
import { MaterialTableToolbar } from "./material-table-toolbar";

interface MaterialTableProps {
  basePath: string;
  showActions?: boolean;
}

export function MaterialTable({
  basePath,
  showActions = true,
}: MaterialTableProps) {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.bm.material.edit],
  });

  const {
    materials,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    archived,
  } = useMaterial();

  const { columns, columnVisibility } = useMaterialColumns();

  // 使用 useCallback 稳定 toolbarComponent 引用，避免不必要的组件卸载/挂载
  const toolbarComponent = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- generic type for props
    (props: any) => (
      <MaterialTableToolbar
        {...props}
        basePath={basePath}
        showActions={showActions}
      />
    ),
    [basePath, showActions],
  );

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={materials}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          tableScroll={false}
          total={total}
          context={{ disableEdit: archived ? true : !canEdit }}
          showPagination={false}
          toolbarComponent={toolbarComponent}
          columnVisibility={columnVisibility}
        />
      </TableCard>
      {!archived && (
        <>
          <CreateMaterialDialog />
        </>
      )}
    </>
  );
}
