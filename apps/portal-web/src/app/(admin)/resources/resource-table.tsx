"use client";

import { ResourceTableToolbar } from "@/app/(admin)/resources/resource-table-toolbar";
import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { CreateResourceModal } from "./create-resource";
import { useResourceColumns } from "./resource-columns";
import { useResource } from "./use-resource";

function ResourceTable() {
  const {
    resource,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    initialLabelId,
  } = useResource();

  const resourceColumns = useResourceColumns();
  return (
    <>
      <TableCard>
        <ControlledDataTable
          columns={resourceColumns}
          data={resource}
          loading={false}
          onPageChange={handlePageChange}
          onSortChange={handleSortChange}
          pageIndex={pageIndex}
          pageSize={pageSize}
          sorting={sorting ? stringToSortingState(sorting) : []}
          total={total}
          showPagination={false}
          toolbarComponent={(props) => (
            <ResourceTableToolbar {...props} labelId={initialLabelId || ""} />
          )}
        />
      </TableCard>
      <CreateResourceModal />
    </>
  );
}

export { ResourceTable };
