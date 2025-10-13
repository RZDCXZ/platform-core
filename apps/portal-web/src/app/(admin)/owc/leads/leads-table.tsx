"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useLeadsColumns } from "./leads-columns";
import { LeadsTableToolbar } from "./leads-table-toolbar";
import { useLeads } from "./use-leads";

function LeadsTable() {
  const {
    leads,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useLeads();

  const columns = useLeadsColumns();

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-hidden">
        <ControlledDataTable
          columns={columns}
          data={leads}
          total={total}
          pageIndex={pageIndex}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          sorting={sorting ? stringToSortingState(sorting) : []}
          toolbarComponent={LeadsTableToolbar}
          showPagination={false}
        />
      </div>
    </NakedCard>
  );
}

export { LeadsTable };
