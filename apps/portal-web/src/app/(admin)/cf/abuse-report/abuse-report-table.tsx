"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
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
    <TableCard>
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
    </TableCard>
  );
}
