"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useDeviceSellerColumns } from "./device-seller-columns";
import { DeviceSellerTableToolbar } from "./device-seller-table-toolbar";
import { useDeviceSellers } from "./use-device-sellers";

export function DeviceSellerTable() {
  const { deviceSellers, pageIndex, pageSize, total, handlePageChange } =
    useDeviceSellers();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.partner.deviceSeller.edit],
  });

  const columns = useDeviceSellerColumns();

  return (
    <TableCard>
      <ControlledDataTable
        columns={columns}
        data={deviceSellers}
        pageIndex={pageIndex}
        pageSize={pageSize}
        total={total}
        onPageChange={handlePageChange}
        toolbarComponent={DeviceSellerTableToolbar}
        context={{ disableEdit: !canEdit }}
        fixedHeader
        showPagination={false}
        tableScroll
      />
    </TableCard>
  );
}
