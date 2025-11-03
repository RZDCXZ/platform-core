"use client";

import { ControlledDataTable } from "@/components/data-table";
import { Card, CardContent } from "@/components/ui/card";
import { stringToSortingState } from "@/helpers/search";

import { useAbuseReportColumns } from "./abuse-report-columns";
import { AbuseReportTableToolbar } from "./abuse-report-table-toolbar";
import { useAbuseReport } from "./use-abuse-report";

export function AbuseReportTable() {
  const {
    abuseReports,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useAbuseReport();

  const columns = useAbuseReportColumns();

  return (
    <Card className="flex grow flex-col overflow-hidden !rounded-lg !py-0 shadow-sm">
      <CardContent className="flex h-full flex-col !px-0 !pb-0">
        <div className="flex-1 overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={abuseReports}
            onPageChange={handlePageChange}
            onSortChange={handleSortChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            sorting={sorting ? stringToSortingState(sorting) : []}
            tableScroll={false}
            total={total}
            showPagination={false}
            toolbarComponent={AbuseReportTableToolbar}
          />
        </div>
      </CardContent>
    </Card>
  );
}

