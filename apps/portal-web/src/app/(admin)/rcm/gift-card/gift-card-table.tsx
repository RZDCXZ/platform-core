"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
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
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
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
          </div>
        </CardContent>
      </Card>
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
