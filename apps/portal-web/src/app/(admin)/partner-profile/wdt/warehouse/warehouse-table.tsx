"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import type { Warehouse } from "@/features/partner";

import { usePortalWarehouseListColumns } from "./warehouse-columns";

interface PartnerTableProps {
  warehouseList: Warehouse[];
}

function PortalWarehouseListTable({ warehouseList }: PartnerTableProps) {
  const portalWarehouseListColumns = usePortalWarehouseListColumns();
  return (
    <Card>
      <CardContent>
        <ControlledDataTable
          columns={portalWarehouseListColumns}
          data={warehouseList}
          showPagination={false}
        />
      </CardContent>
    </Card>
  );
}

export { PortalWarehouseListTable };
