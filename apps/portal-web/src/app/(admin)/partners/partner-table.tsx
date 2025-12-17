"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { usePartnerColumns } from "./partner-columns";
import { PartnerTableToolbar } from "./partner-table-toolbar";
import { usePartners } from "./use-partners";

function PartnerTable() {
  const {
    partners,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = usePartners();

  const partnerColumns = usePartnerColumns();

  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={partnerColumns}
          data={partners}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          showPagination={false}
          toolbarComponent={PartnerTableToolbar}
        />
      </TableCard>
    </>
  );
}

export { PartnerTable };
