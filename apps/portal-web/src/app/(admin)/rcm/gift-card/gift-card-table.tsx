"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { useGiftCardColumns } from "./gift-card-columns";
import { GiftCardDetailDialog } from "./gift-card-detail-dialog";
import { GiftCardTableToolbar } from "./gift-card-table-toolbar";
import { RedeemGiftCardDialog } from "./redeem-gift-card-dialog";
import { useGiftCard } from "./use-gift-card";

export function GiftCardTable() {
  // 权限检查
  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.rcm.giftCard.edit],
  });

  const {
    giftCards,
    handlePageChange,
    pageIndex,
    pageSize,
    sorting,
    handleSortChange,
    total,
    hideGiftCardDetail,
    showDetailDialog,
    giftCard,
  } = useGiftCard();

  const columns = useGiftCardColumns();

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={columns}
          data={giftCards}
          onPageChange={handlePageChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          onSortChange={handleSortChange}
          tableScroll={false}
          total={total}
          context={{ disableEdit: !canEdit }}
          showPagination={false}
          toolbarComponent={GiftCardTableToolbar}
        />
      </TableCard>
      <GiftCardDetailDialog
        giftCard={giftCard}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideGiftCardDetail();
          }
        }}
      />
      <RedeemGiftCardDialog />
    </>
  );
}
