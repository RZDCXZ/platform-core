"use client";

import { TableCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { useResourceCreationColumns } from "./resource-columns";
import { ResourceTableToolbar } from "./resource-table-toolbar";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourceTable() {
  const { resourcesTobeCreate } = useBulkCreateResource();
  const resourceCreationColumns = useResourceCreationColumns();

  return (
    <TableCard className="bg-transparent">
      <ControlledDataTable
        columns={resourceCreationColumns}
        data={resourcesTobeCreate}
        showPagination={false}
        tableScroll={false}
        toolbarComponent={ResourceTableToolbar}
      />
    </TableCard>
  );
}

export { ResourceTable };
