import { NakedCard } from "@/components/card-container";
import { DataTable } from "@/components/data-table";
import type { PortalApp } from "@/features/portal-website-config";

import { portalAppListColumns } from "./app-columns";

interface PartnerTableProps {
  appList: PortalApp[];
}

function PortalAppListTable({ appList }: PartnerTableProps) {
  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <DataTable
          columns={portalAppListColumns}
          data={appList}
          showPagination={false}
        />
      </div>
    </NakedCard>
  );
}

export { PortalAppListTable };
