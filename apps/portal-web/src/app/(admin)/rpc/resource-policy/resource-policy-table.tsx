"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { getResourcePolicyColumns } from "./resource-policy-columns";
import { ResourcePolicyTableToolbar } from "./resource-policy-table-toolbar";
import { useResourcePolicy } from "./use-resource-policy";

export function ResourcePolicyTable() {
  const { resourcePolicies, total, pageIndex, pageSize, handlePageChange } =
    useResourcePolicy();

  const resourcePolicyColumns = getResourcePolicyColumns();

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <ControlledDataTable
          columns={resourcePolicyColumns}
          data={resourcePolicies}
          loading={false}
          pageIndex={pageIndex}
          pageSize={pageSize}
          total={total}
          tableScroll={false}
          onPageChange={handlePageChange}
          showPagination={false}
          toolbarComponent={ResourcePolicyTableToolbar}
        />
      </NakedCard>
    </>
  );
}
