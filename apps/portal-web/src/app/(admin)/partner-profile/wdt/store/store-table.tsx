"use client";

import { DataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import type { Store } from "@/features/partner";
import type { Reseller } from "@/features/reseller";

import { getPortalStoreListColumns } from "./store-columns";

interface PartnerTableProps {
  storeList: Store[];
  resellers: Reseller[];
}

function PortalStoreListTable({ storeList, resellers }: PartnerTableProps) {
  const columns = getPortalStoreListColumns(resellers);
  return (
    <Card>
      <CardContent>
        <DataTable columns={columns} data={storeList} showPagination={false} />
      </CardContent>
    </Card>
  );
}

export { PortalStoreListTable };
