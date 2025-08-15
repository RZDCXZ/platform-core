"use client";

import { ResourceTableToolbar } from "@/app/(admin)/resources/resource-table-toolbar";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
import { stringToSortingState } from "@/helpers/search";

import { CreateResourceModal } from "./create-resource";
import { getResourceColumns } from "./resource-columns";
import { useResource } from "./use-resource";

function ResourceTable() {
  const {
    resource,
    showDeleteResourceConfirmation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
    showResourceDetail,
    initialLabelId,
    handleCopyResourceLink,
    showResourceEdit,
  } = useResource();

  const resourceColumns = getResourceColumns({
    onDelete: showDeleteResourceConfirmation,
    onShowDetail: showResourceDetail,
    onCopyLink: handleCopyResourceLink,
    onEdit: showResourceEdit,
  });
  return (
    <>
      <NakedCard className="flex size-full flex-col overflow-hidden bg-transparent">
        <div className="bg-card grow overflow-auto">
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
        </div>
      </NakedCard>
      <CreateResourceModal />
    </>
  );
}

export { ResourceTable };
