"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { useAccessPolicyColumns } from "./access-policy-columns";
import { AccessPolicyDetailDrawer } from "./access-policy-detail-drawer";
import { AccessPolicyTableToolbar } from "./access-policy-table-toolbar";
import { SyncDialog } from "./sync-dialog";
import { useAccessPolicy } from "./use-access-policy";

export function AccessPolicyTable() {
  const {
    accessPolicies,
    total,
    pageIndex,
    pageSize,
    sorting,
    handleSortChange,
    handlePageChange,
    showSyncDialog,
    currentPolicy,
  } = useAccessPolicy();

  const accessPolicyColumns = useAccessPolicyColumns();
  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <ControlledDataTable
          columns={accessPolicyColumns}
          data={accessPolicies}
          loading={false}
          pageIndex={pageIndex}
          pageSize={pageSize}
          total={total}
          sorting={sorting ? stringToSortingState(sorting) : []}
          onSortChange={handleSortChange}
          tableScroll={false}
          onPageChange={handlePageChange}
          showPagination={false}
          toolbarComponent={AccessPolicyTableToolbar}
        />
      </NakedCard>
      <AccessPolicyDetailDrawer />
      <SyncDialog open={showSyncDialog} accessPolicy={currentPolicy} />
    </>
  );
}
