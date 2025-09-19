"use client";

import { ResellerTableToolbar } from "@/app/(admin)/stock/reseller/reseller-table-toolbar";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteResellerById } from "./action";
import { useResellerColumns } from "./reseller-columns";
import { ResellerDeleteDialog } from "./reseller-delete-dialog";
import { ResellerDetailDialog } from "./reseller-detail-dialog";
import { useReseller } from "./use-reseller";

function ResellerTable() {
  const toaster = useToast();

  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.reseller.edit],
  });
  const {
    resellers,
    resellerToBeDelete,
    showDeleteResellerConfirmation,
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

  const handleDeleteReseller = async () => {
    if (resellerToBeDelete) {
      const response = await deleteResellerById(resellerToBeDelete.id);
      if (response.success) {
        showDeleteResellerConfirmation();
        toaster.success("经销商删除成功");
      }
    }
  };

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

      <ResellerDeleteDialog
        reseller={resellerToBeDelete}
        open={!!resellerToBeDelete}
        onConfirm={handleDeleteReseller}
        onCancel={() => showDeleteResellerConfirmation()}
      />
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
