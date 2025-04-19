import { Card, CardBody } from "@repo/ui/cards";
import { DataTable } from "@repo/ui/data-table";

import type { Warehouse } from "@/features/partner";

import { portalWarehouseListColumns } from "./warehouse-columns";

interface PartnerTableProps {
  warehouseList: Warehouse[];
}

function PortalWarehouseListTable({ warehouseList }: PartnerTableProps) {
  return (
    <Card>
      <CardBody>
        <DataTable
          columns={portalWarehouseListColumns}
          data={warehouseList}
          showPagination={false}
        />
      </CardBody>
    </Card>
  );
}

export { PortalWarehouseListTable };
