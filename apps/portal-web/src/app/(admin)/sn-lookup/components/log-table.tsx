"use client";

import { useLog } from "@/app/(admin)/sn-lookup/use-log";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { getLogColumns } from "./log-columns";

function LogTable() {
  const { logs, handlePageChange, onSortingChange, sorting, pageIndex } =
    useLog();
  const logColumns = getLogColumns();

  return (
    <NakedCard className="flex min-h-0 flex-1 flex-col">
      <ControlledDataTable
        columns={logColumns}
        data={logs}
        loading={false}
        onPageChange={handlePageChange}
        onSortChange={onSortingChange}
        pageIndex={pageIndex}
        pageSize={10}
        showPagination={false}
        sorting={sorting}
        total={10}
        className="min-h-0 flex-1"
        showTotal={false}
      />
    </NakedCard>
  );
}

export { LogTable };
