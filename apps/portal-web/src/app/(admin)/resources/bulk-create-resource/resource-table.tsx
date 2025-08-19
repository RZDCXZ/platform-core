"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { useResourceCreationColumns } from "./resource-columns";
import { ResourceTableToolbar } from "./resource-table-toolbar";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourceTable() {
  const {
    resourcesTobeCreate,
  } = useBulkCreateResource();
  const resourceCreationColumns = useResourceCreationColumns();

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={resourceCreationColumns}
          data={resourcesTobeCreate}
          showPagination={false}
          tableScroll={false}
          toolbarComponent={ResourceTableToolbar}
        />
      </div>
    </NakedCard>
  );
}

export { ResourceTable };
