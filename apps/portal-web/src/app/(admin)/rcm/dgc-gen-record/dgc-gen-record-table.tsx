"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { useDgcGenRecordColumns } from "./dgc-gen-record-columns";
import { DgcGenRecordTableToolbar } from "./dgc-gen-record-toolbar";
import { useDgcGenRecord } from "./use-dgc-gen-record";

export function DgcGenRecordTable() {
  const {
    dgcGenRecords,
    total,
    pageIndex,
    pageSize,
    sorting,
    handleSortChange,
    handlePageChange,
  } = useDgcGenRecord();

  const dgcGenRecordColumns = useDgcGenRecordColumns();
  return (
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={dgcGenRecordColumns}
            data={dgcGenRecords}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            showPagination={false}
            toolbarComponent={DgcGenRecordTableToolbar}
          />
        </div>
      </CardContent>
    </Card>
  );
}
