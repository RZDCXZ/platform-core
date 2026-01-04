"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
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
      <TableCard>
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
      </TableCard>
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
