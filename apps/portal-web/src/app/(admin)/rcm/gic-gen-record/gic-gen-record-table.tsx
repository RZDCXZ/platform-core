"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { useGicGenRecordColumns } from "./gic-gen-record-columns";
import { GicGenRecordTableToolbar } from "./gic-gen-record-toolbar";
import { useGicGenRecord } from "./use-gic-gen-record";

export function GicGenRecordTable() {
  const {
    gicGenRecords,
    total,
    pageIndex,
    pageSize,
    sorting,
    handleSortChange,
    handlePageChange,
  } = useGicGenRecord();

  const gicGenRecordColumns = useGicGenRecordColumns();
  return (
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={gicGenRecordColumns}
            data={gicGenRecords}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            showPagination={false}
            toolbarComponent={GicGenRecordTableToolbar}
          />
        </div>
      </CardContent>
    </Card>
  );
}

