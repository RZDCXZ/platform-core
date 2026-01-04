"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useCampaignColumns } from "./campaign-columns";
import { CampaignTableToolbar } from "./campaign-table-toolbar";
import { useCampaign } from "./use-campaign";

function CampaignTable() {
  const {
    campaigns,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useCampaign();

  const campaignColumns = useCampaignColumns();

  // 检查编辑权限
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.rcm.campaign.edit],
  });

  return (
    <TableCard>
      <ControlledDataTable
        columns={campaignColumns}
        data={campaigns}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        total={total}
        showPagination={false}
        toolbarComponent={CampaignTableToolbar}
        context={{ disableEdit: !canEdit }}
      />
    </TableCard>
  );
}

export { CampaignTable };
