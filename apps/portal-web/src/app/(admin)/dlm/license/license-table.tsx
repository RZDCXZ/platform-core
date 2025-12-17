"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useLicenseRecordColumns } from "./license-columns";
import { LicenseTableToolbar } from "./license-toolbar";
import { useLicense } from "./use-license";

export function LicenseTable() {
  const {
    licenseRecords,
    handlePageChange,
    handleSortChange,
    pageIndex,
    pageSize,
    sorting,
    total,
  } = useLicense();

  const columns = useLicenseRecordColumns();

  return (
    <TableCard>
      <ControlledDataTable
        columns={columns}
        data={licenseRecords}
        loading={false}
        onPageChange={handlePageChange}
        onSortChange={handleSortChange}
        pageIndex={pageIndex}
        pageSize={pageSize}
        sorting={sorting ? stringToSortingState(sorting) : []}
        total={total}
        tableScroll={false}
        showPagination={false}
        toolbarComponent={LicenseTableToolbar}
      />
    </TableCard>
  );
}
