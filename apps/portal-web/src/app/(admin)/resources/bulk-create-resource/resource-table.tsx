"use client";

import { type Table } from "@tanstack/react-table";

import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { useManualUploader } from "@/components/uploader/hooks/use-manual-uploader";

import { useResourceCreationColumns } from "./resource-columns";
import { ResourceTableToolbar } from "./resource-table-toolbar";
import { ResourceWithCreationState } from "./types";
import { useBulkCreateResource } from "./use-bulk-create-resource";

function ResourceTable({ useUploader }: { useUploader: ReturnType<typeof useManualUploader>["useUploader"] }) {
  const {
    resourcesTobeCreate,
    handleCreate
  } = useBulkCreateResource();
  const resourceCreationColumns = useResourceCreationColumns();
  const uploader = useUploader();
  const executor = (resource: ResourceWithCreationState, index: number) => {
      uploader.uploadFile(resource.file, { rowIndex: index });
  };

  // 创建一个包装组件来传递 onImport
  const ToolbarComponent = ({ table, pagination }: { table?: Table<unknown>; pagination?: React.ReactNode }) => (
    <ResourceTableToolbar table={table} pagination={pagination} onImport={() => {
      handleCreate(executor);
    }} />
  );

  return (
    <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
      <div className="bg-card grow overflow-auto">
        <ControlledDataTable
          columns={resourceCreationColumns}
          data={resourcesTobeCreate}
          showPagination={false}
          tableScroll={false}
          toolbarComponent={ToolbarComponent}
        />
      </div>
    </NakedCard>
  );
}

export { ResourceTable };
