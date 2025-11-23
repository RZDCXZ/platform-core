"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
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
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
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
        </div>
      </CardContent>
    </Card>
  );
}

