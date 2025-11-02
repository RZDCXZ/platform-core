"use client";

import { ControlledDataTable } from "@/components/data-table";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useSupplierColumns } from "./supplier-columns";
import { SupplierTableToolbar } from "./supplier-table-toolbar";
import { useSupplier } from "./use-supplier";

export function SupplierTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.bm.supplier.manage],
  });
  const { suppliers, loading } = useSupplier();
  const { columns } = useSupplierColumns();

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden">
      <ControlledDataTable
        data={suppliers}
        columns={columns}
        showPagination={false}
        tableScroll={true}
        loading={loading}
        context={{ disableEdit: !canEdit }}
        toolbarComponent={() => <SupplierTableToolbar />}
      />
    </div>
  );
}
