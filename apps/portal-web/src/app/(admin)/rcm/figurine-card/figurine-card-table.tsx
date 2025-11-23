"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { useFigurineCardColumns } from "./figurine-card-columns";
import { FigurineCardDetailDialog } from "./figurine-card-detail-dialog";
import { FigurineCardTableToolbar } from "./figurine-card-table-toolbar";
import { RedeemFigurineCardDialog } from "./redeem-figurine-card-dialog";
import { useFigurineCard } from "./use-figurine-card";

export function FigurineCardTable() {
  const {
    figurineCards,
    handlePageChange,
    pageIndex,
    pageSize,
    sorting,
    total,
    figurineCard,
    showDetailDialog,
    hideFigurineCardDetail,
    handleSortChange,
  } = useFigurineCard();

  const columns = useFigurineCardColumns();

  return (
    <>
      <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
        <CardContent className="flex h-full flex-col !px-0 !pb-0">
          <div className="flex-1 overflow-auto">
            <ControlledDataTable
              columns={columns}
              data={figurineCards}
              onPageChange={handlePageChange}
              onSortChange={handleSortChange}
              pageIndex={pageIndex}
              pageSize={pageSize}
              sorting={sorting ? stringToSortingState(sorting) : []}
              tableScroll={false}
              total={total}
              showPagination={false}
              toolbarComponent={FigurineCardTableToolbar}
            />
          </div>
        </CardContent>
      </Card>
      <FigurineCardDetailDialog
        figurineCard={figurineCard}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideFigurineCardDetail();
          }
        }}
      />
      <RedeemFigurineCardDialog />
    </>
  );
}

