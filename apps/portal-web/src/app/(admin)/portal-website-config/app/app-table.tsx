import { Card, CardBody } from "@repo/ui/cards";
import { DataTable } from "@repo/ui/data-table";

import type { PortalApp } from "@/features/portal-website-config";

import { portalAppListColumns } from "./app-columns";

interface PartnerTableProps {
  appList: PortalApp[];
}

function PortalAppListTable({ appList }: PartnerTableProps) {
  return (
    <Card>
      <CardBody>
        <DataTable
          columns={portalAppListColumns}
          data={appList}
          showPagination={false}
        />
      </CardBody>
    </Card>
  );
}

export { PortalAppListTable };
