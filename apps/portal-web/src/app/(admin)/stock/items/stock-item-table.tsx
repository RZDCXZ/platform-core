"use client";

import { TableCard } from "@/components/card-container";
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
    <TableCard>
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
    </TableCard>
  );
}

export { StockItemTable };
