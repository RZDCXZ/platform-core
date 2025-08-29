"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import type { Store } from "@/features/partner";
import type { Reseller } from "@/features/reseller";

import { usePortalStoreListColumns } from "./store-columns";

interface PartnerTableProps {
  storeList: Store[];
  resellers: Reseller[];
}

function PortalStoreListTable({ storeList, resellers }: PartnerTableProps) {
  const columns = usePortalStoreListColumns(resellers);
  return (
    <Card>
      <CardContent>
        <ControlledDataTable
          columns={columns}
          data={storeList}
          showPagination={false}
          tableScroll={false}
        />
      </CardContent>
    </Card>
  );
}

export { PortalStoreListTable };
