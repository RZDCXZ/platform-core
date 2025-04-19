"use client";

import { Card, CardBody } from "@repo/ui/cards";
import { DataTable } from "@repo/ui/data-table";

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
      <CardBody>
        <DataTable columns={columns} data={storeList} showPagination={false} />
      </CardBody>
    </Card>
  );
}

export { PortalStoreListTable };
