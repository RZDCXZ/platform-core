"use client";

import { ControlledDataTable } from "@/components/data-table";

import { useSupplierColumns } from "./supplier-columns";
import { SupplierTableToolbar } from "./supplier-table-toolbar";
import { useSupplier } from "./use-supplier";

export function SupplierTable() {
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
        toolbarComponent={() => <SupplierTableToolbar />}
      />
    </div>
  );
}
