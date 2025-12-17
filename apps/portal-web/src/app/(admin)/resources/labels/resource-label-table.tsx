"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { CreateResourceLabel } from "./create-resource-label";
import { useResourceLabelColumns } from "./resource-label-columns";
import { ResourceLabelTableToolbar } from "./resource-label-table-toolbar";
import { useResourceLabel } from "./use-resource-label";

export function ResourceLabelTable() {
  const {
    resourceLabels,
    handlePageChange,
    pageIndex,
    pageSize,
    total,
    canEdit,
  } = useResourceLabel();

  const columns = useResourceLabelColumns();

  return (
    <>
      <TableCard>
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
      </TableCard>
      <CreateResourceLabel />
    </>
  );
}
