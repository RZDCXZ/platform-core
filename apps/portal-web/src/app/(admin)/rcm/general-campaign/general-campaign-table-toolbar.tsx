import { Download, Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Campaign } from "@/features/campaign";
import { permissions } from "@/lib/route";

import { useGeneralCampaign } from "./use-general-campaign";

import type { Table } from "@tanstack/react-table";

interface GeneralCampaignTableToolbarProps {
  table?: Table<Campaign>;
  pagination?: React.ReactNode;
}

export function GeneralCampaignTableToolbar({
  pagination,
}: GeneralCampaignTableToolbarProps) {
  const { generalCampaigns } = useGeneralCampaign();
  return (
    <>
      <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
        <div className="inline-flex items-center gap-3">
          <PermissionGuard
            requiredPermissions={[permissions.rcm.generalCampaign.create]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              onClick={() => {}}
            >
              <Plus size={16} />
              <span>新建促销</span>
            </Button>
          </PermissionGuard>

          <PermissionGuard
            requiredPermissions={[permissions.rcm.generalCampaign.export]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              disabled={generalCampaigns.length === 0}
              onClick={() => {}}
            >
              <Download size={16} />
              <span>导出</span>
            </Button>
          </PermissionGuard>
        </div>
        {pagination}
      </div>
    </>
  );
}
