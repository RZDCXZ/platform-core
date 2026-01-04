"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useAppWishListColumns } from "./app-wish-list-columns";
import { AppWishListTableToolbar } from "./app-wish-list-table-toolbar";
import { useAppWishList } from "./use-app-wish-list";

export function AppWishListTable() {
  const {
    appWishLists,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useAppWishList();

  const columns = useAppWishListColumns();

  return (
    <TableCard>
      <ControlledDataTable
        columns={columns}
        data={appWishLists}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        tableScroll={false}
        total={total}
        showPagination={false}
        toolbarComponent={AppWishListTableToolbar}
      />
    </TableCard>
  );
}
