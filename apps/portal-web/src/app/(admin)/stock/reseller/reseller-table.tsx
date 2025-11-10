"use client";

import { ResellerTableToolbar } from "@/app/(admin)/stock/reseller/reseller-table-toolbar";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useResellerColumns } from "./reseller-columns";
import { ResellerDetailDialog } from "./reseller-detail-dialog";
import { useReseller } from "./use-reseller";

function ResellerTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.reseller.edit],
  });
  const {
    resellers,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    resellerDetail,
    showDetailDialog,
    hideResellerDetail,
  } = useReseller();

  const resellerColumns = useResellerColumns();
  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={resellerColumns}
            data={resellers}
            loading={false}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            total={total}
            context={{ disableEdit: !canEdit }}
            showPagination={false}
            toolbarComponent={ResellerTableToolbar}
          />
        </div>
      </NakedCard>
      <ResellerDetailDialog
        reseller={resellerDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideResellerDetail();
          }
        }}
      />
    </>
  );
}

export { ResellerTable };
