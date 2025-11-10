"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useResourcePolicyColumns } from "./resource-policy-columns";
import { ResourcePolicyTableToolbar } from "./resource-policy-table-toolbar";
import { useResourcePolicy } from "./use-resource-policy";

export function ResourcePolicyTable() {
  const {
    resourcePolicies,
    total,
    pageIndex,
    pageSize,
    sorting,
    handlePageChange,
    handleSortChange,
  } = useResourcePolicy();

  const resourcePolicyColumns = useResourcePolicyColumns();
  return (
    <NakedCard className="flex size-full flex-col overflow-scroll bg-transparent">
      <ControlledDataTable
        columns={resourcePolicyColumns}
        data={resourcePolicies}
        loading={false}
        pageIndex={pageIndex}
        pageSize={pageSize}
        total={total}
        sorting={sorting ? stringToSortingState(sorting) : []}
        onSortChange={handleSortChange}
        tableScroll={false}
        onPageChange={handlePageChange}
        showPagination={false}
        toolbarComponent={ResourcePolicyTableToolbar}
      />
    </NakedCard>
  );
}
