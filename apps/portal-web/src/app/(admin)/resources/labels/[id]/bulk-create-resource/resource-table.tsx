"use client";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";

import { getResourceCreationColumns } from "./resource-columns";
import { ResourceTableToolbar } from "./resource-table-toolbar";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourceTable() {
  const {
    isLoading,
    retry,
    handleUpdateField,
    handleRemove,
    resourcesTobeCreate,
  } = useBulkCreateResource();
  const resourceCreationColumns = getResourceCreationColumns({
    retry,
    remove: handleRemove,
    loading: isLoading,
    handleUpdate: handleUpdateField,
  });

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
