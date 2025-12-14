import dayjs from "dayjs";
import { Download, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { ExportModal } from "@/components/xlsx-export-modal";
import { type Campaign } from "@/features/campaign";
import { listGeneralCampaigns } from "@/features/general-campaign";
import { permissions } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { CreateGeneralCampaignModal } from "./create-general-campaign";
import { useGeneralCampaignColumns } from "./general-campaign-columns";
import { toQuery } from "./helper";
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
  const [showExportDialog, setShowExportDialog] = useState<boolean>(false);
  // 创建模态框状态
  const [showCreateModal, setShowCreateModal] = useState(false);
  const searchParams = useSearchParams();
  const columns = useGeneralCampaignColumns();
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
              onClick={() => {
                setShowCreateModal(true);
              }}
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
          api={listGeneralCampaigns}
          args={toQuery(
            Object.fromEntries(
              searchParams?.entries() || [],
            ) as SearchParamsType,
          )}
          columns={columns}
          filename={`通用礼品卡促销${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={() => setShowExportDialog(false)}
          title="通用礼品卡促销导出"
        />
      )}

      <CreateGeneralCampaignModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}
