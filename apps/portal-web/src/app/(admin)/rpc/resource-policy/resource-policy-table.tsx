"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { type ResourcePolicy } from "@/features/resource-policy";

import { getResourcePolicyColumns } from "./resource-policy-columns";
import { ResourcePolicyTableToolbar } from "./resource-policy-table-toolbar";
import { SyncDialog } from "./sync-dialog";
import { useResourcePolicy } from "./use-resource-policy";

export function ResourcePolicyTable() {
  const {
    resourcePolicies,
    total,
    pageIndex,
    pageSize,
    handlePageChange,
    showSyncDialog,
    setShowSyncDialog,
    currentPolicy,
    setCurrentPolicy,
    handleDeleteResourcePolicy,
    handleEditResourcePolicy,
    canDelete,
    canEdit,
    canSync,
  } = useResourcePolicy();

  const resourcePolicyColumns = getResourcePolicyColumns({
    onShowSyncDialog: (resourcePolicy: ResourcePolicy) => {
      setCurrentPolicy(resourcePolicy);
      setShowSyncDialog(true);
    },
    onDelete: handleDeleteResourcePolicy,
    onEdit: handleEditResourcePolicy,
    canDelete,
    canEdit,
    canSync,
  });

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
      <SyncDialog open={showSyncDialog} resourcePolicy={currentPolicy} />
    </>
  );
}
