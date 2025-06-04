import { DataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import type { Warehouse } from "@/features/partner";

import { portalWarehouseListColumns } from "./warehouse-columns";

interface PartnerTableProps {
  warehouseList: Warehouse[];
}

function PortalWarehouseListTable({ warehouseList }: PartnerTableProps) {
  return (
    <Card>
      <CardContent>
        <DataTable
          columns={portalWarehouseListColumns}
          data={warehouseList}
          showPagination={false}
        />
      </CardContent>
    </Card>
  );
}

export { PortalWarehouseListTable };
