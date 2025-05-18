"use client";

import { useLog } from "@/app/(admin)/sn-lookup/use-log";
import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";

import { getLogColumns } from "./log-columns";

function LogTable() {
  const { logs, handlePageChange, onSortingChange, sorting } = useLog();
  const logColumns = getLogColumns();

  return (
    <Card>
      <CardContent>
        <ControlledDataTable
          columns={logColumns}
          data={logs}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={onSortingChange}
          pageIndex={0}
          pageSize={10}
          showPagination={false}
          sorting={sorting}
          total={10}
        />
      </CardContent>
    </Card>
  );
}

export { LogTable };
