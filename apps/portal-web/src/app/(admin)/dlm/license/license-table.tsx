"use client";

import { NakedCard } from "@/components/card-container";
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
    <NakedCard className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex-1 overflow-auto">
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
      </div>
    </NakedCard>
  );
}
