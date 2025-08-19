"use client";

import { ResourceDeleteDialog } from "./resource-delete-dialog";
import { ResourceDetailDialog } from "./resource-detail-dialog";
import { ResourceEditDialog } from "./resource-edit-dialog";
import { ResourceGrid } from "./resource-grid";
import { ResourceTable } from "./resource-table";
import { ResourceTableToolbar } from "./resource-table-toolbar";
import { useResource } from "./use-resource";

interface ResourcePageContentProps {
  view?: string;
}

export function ResourcePageContent({ view }: ResourcePageContentProps) {
  const {
    resourceDetail,
    hideResourceDetail,
    showDetailDialog,
  } = useResource();

  return (
    <>
      <div className="flex grow flex-col gap-y-6 overflow-hidden">
        {view === "list" ? (
          <ResourceTable />
        ) : (
          <ResourceGrid toolbarComponent={ResourceTableToolbar} />
        )}
      </div>

      {/* 资源详情弹窗 */}
      <ResourceDetailDialog
        resource={resourceDetail}
        open={showDetailDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideResourceDetail();
          }
        }}
      />

      {/* 资源编辑弹窗 */}
      <ResourceEditDialog />

      {/* 资源删除弹窗 */}
      <ResourceDeleteDialog />
    </>
  );
}
