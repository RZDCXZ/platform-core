"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useStockItemColumns } from "./stock-item-columns";
import { StockItemTableToolbar } from "./stock-item-table-toolbar";
import { useStockItem } from "./use-stock-item";

function StockItemTable() {
  const {
    devices,
    handlePageChange,
    handleSortChange,
    total,
    pageSize,
    pageIndex,
    sorting,
  } = useStockItem();

  const stockItemColumns = useStockItemColumns();

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={stockItemColumns}
          data={devices}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          tableScroll={false}
          showPagination={false}
          toolbarComponent={StockItemTableToolbar}
        />
      </div>
    </NakedCard>
  );
}

export { StockItemTable };
