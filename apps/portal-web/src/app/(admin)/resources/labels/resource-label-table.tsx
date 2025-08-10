"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { CreateResourceLabel } from "./create-resource-label";
import { DeleteResourceLabelModal } from "./delete-resource-label-modal";
import { getResourceLabelColumns } from "./resource-label-columns";
import { ResourceLabelTableToolbar } from "./resource-label-table-toolbar";
import { useResourceLabel } from "./use-resource-label";

export function ResourceLabelTable() {
  const {
    resourceLabels,
    handlePageChange,
    handleUpdateResourceLabel,
    pageIndex,
    pageSize,
    total,
    canDelete,
    showDeleteConfirm,
    canEdit,
    fieldErrors,
  } = useResourceLabel();

  const columns = getResourceLabelColumns({
    handleUpdate: handleUpdateResourceLabel,
    onDelete: showDeleteConfirm,
    canDelete,
    fieldErrors,
  });

  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
          <ControlledDataTable
            columns={columns}
            data={resourceLabels}
            onPageChange={handlePageChange}
            pageIndex={pageIndex}
            pageSize={pageSize}
            total={total}
            context={{ disableEdit: !canEdit }}
            showPagination={false}
            toolbarComponent={ResourceLabelTableToolbar}
          />
        </div>
      </NakedCard>
      <CreateResourceLabel />
      <DeleteResourceLabelModal />
    </>
  );
}
