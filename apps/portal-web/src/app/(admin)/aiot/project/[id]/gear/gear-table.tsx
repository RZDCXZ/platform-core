"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useGearColumns } from "./gear-columns";
import { GearDebugDialog } from "./gear-debug-dialog";
import { GearStateDialog } from "./gear-state-dialog";
import { GearTableToolbar } from "./gear-table-toolbar";
import { useGear } from "./use-gear";

function GearTable() {
  const {
    gears,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useGear();

  const columns = useGearColumns();
  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.aiot.project.edit],
  });

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={gears}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          tableScroll={false}
          showPagination={false}
          toolbarComponent={GearTableToolbar}
          context={{ disableEdit: !canEdit }}
        />
      </TableCard>
      <GearDebugDialog />
      <GearStateDialog />
    </>
  );
}

export { GearTable };

