"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useGeneralCampaignColumns } from "./general-campaign-columns";
import { GeneralCampaignTableToolbar } from "./general-campaign-table-toolbar";
import { useGeneralCampaign } from "./use-general-campaign";

function GeneralCampaignTable() {
  const {
    generalCampaigns,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useGeneralCampaign();

  const columns = useGeneralCampaignColumns();

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.rcm.generalCampaign.edit],
  });

  return (
    <NakedCard className="flex max-h-full w-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={columns}
          data={generalCampaigns}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          showPagination={false}
          toolbarComponent={GeneralCampaignTableToolbar}
          context={{ disableEdit: !canEdit }}
        />
      </div>
    </NakedCard>
  );
}

export { GeneralCampaignTable };
