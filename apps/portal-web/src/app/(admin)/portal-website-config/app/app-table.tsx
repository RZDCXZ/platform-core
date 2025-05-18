import { DataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import type { PortalApp } from "@/features/portal-website-config";

import { portalAppListColumns } from "./app-columns";

interface PartnerTableProps {
  appList: PortalApp[];
}

function PortalAppListTable({ appList }: PartnerTableProps) {
  return (
    <Card>
      <CardContent>
        <DataTable
          columns={portalAppListColumns}
          data={appList}
          showPagination={false}
        />
      </CardContent>
    </Card>
  );
}

export { PortalAppListTable };
