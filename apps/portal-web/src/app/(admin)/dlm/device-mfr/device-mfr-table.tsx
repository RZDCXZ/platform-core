"use client";

import { DeviceMfrTableToolbar } from "@/app/(admin)/dlm/device-mfr/device-mfr-table-toolbar";
import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useDeviceMfrColumns } from "./device-mfr-columns";
import { useDeviceMfr } from "./use-device-mfr";

function DeviceMfrTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dlm.deviceMfr.edit],
  });
  const {
    manufacturers,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useDeviceMfr();

  const deviceMfrColumns = useDeviceMfrColumns();
  return (
    <TableCard>
      <ControlledDataTable
        columns={deviceMfrColumns}
        data={manufacturers}
        loading={false}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        total={total}
        context={{ disableEdit: !canEdit }}
        showPagination={false}
        toolbarComponent={DeviceMfrTableToolbar}
      />
    </TableCard>
  );
}

export { DeviceMfrTable };

