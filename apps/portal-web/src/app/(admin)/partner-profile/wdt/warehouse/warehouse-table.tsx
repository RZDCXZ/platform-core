import { NakedCard } from "@/components/card-container";
import { DataTable } from "@/components/data-table";
import type { Warehouse } from "@/features/partner";

import { portalWarehouseListColumns } from "./warehouse-columns";

interface PartnerTableProps {
  warehouseList: Warehouse[];
}

function PortalWarehouseListTable({ warehouseList }: PartnerTableProps) {
  return (
    <NakedCard className="max-h-full max-w-full overflow-auto">
      <DataTable
        columns={portalWarehouseListColumns}
        data={warehouseList}
        showPagination={false}
      />
    </NakedCard>
  );
}

export { PortalWarehouseListTable };
