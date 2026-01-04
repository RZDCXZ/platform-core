"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { useWdtWarehouse } from "./use-warehouse";
import { useWdtWarehouseColumns } from "./warehouse-columns";
import { WarehouseTableToolbar } from "./warehouse-table-toolbar";

export function WdtWarehouseTable() {
  const { warehouseList, canEdit } = useWdtWarehouse();

  const columns = useWdtWarehouseColumns();
  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={warehouseList}
          showPagination={false}
          tableScroll={false}
          context={{ disableEdit: !canEdit }}
          toolbarComponent={WarehouseTableToolbar}
        />
      </TableCard>
    </>
  );
}
