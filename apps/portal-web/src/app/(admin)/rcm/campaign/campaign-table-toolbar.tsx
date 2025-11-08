import dayjs from "dayjs";
import { Plus, Download } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";
import { listCampaigns, type Campaign } from "@/features/campaign";
import { permissions } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { useCampaignColumns } from "./campaign-columns";
import { toQuery } from "./helper";
import { useCampaign } from "./use-campaign";

import type { Table } from "@tanstack/react-table";

interface CampaignTableToolbarProps {
  table?: Table<Campaign>;
  pagination?: React.ReactNode;
}

export function CampaignTableToolbar({
  pagination,
}: CampaignTableToolbarProps) {
  const { setShowCreateModal, campaigns } = useCampaign();
  const [showExportDialog, setShowExportDialog] = useState<boolean>(false);
  const searchParams = useSearchParams();
  const columns = useCampaignColumns();
  return (
    <>
      <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
        <div className="inline-flex items-center gap-3">
          <PermissionGuard
            requiredPermissions={[permissions.rcm.campaign.create]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              onClick={() => {
                setShowCreateModal(true);
              }}
            >
              <Plus size={16} />
              <span>新建促销</span>
            </Button>
          </PermissionGuard>

          <PermissionGuard
            requiredPermissions={[permissions.rcm.campaign.export]}
          >
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              disabled={campaigns.length === 0}
              onClick={() => setShowExportDialog(true)}
            >
              <Download size={16} />
              <span>导出</span>
            </Button>
          </PermissionGuard>
        </div>
        {pagination}
      </div>
      {showExportDialog && (
        <ExportModal
          api={listCampaigns}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
          )}
          columns={columns}
          filename={`设备礼品卡促销${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => setShowExportDialog(false)}
          title="设备礼品卡促销导出"
        />
      )}
    </>
  );
}
