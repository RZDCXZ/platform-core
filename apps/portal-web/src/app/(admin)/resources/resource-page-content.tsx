"use client";

import { Check, X } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
    resourceToBeDelete,
    handleDeleteResource,
    showDeleteResourceConfirmation,
    showEditDialog,
    hideResourceEdit,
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
      <ResourceEditDialog
        open={showEditDialog}
        onOpenChange={(open) => {
          if (!open) {
            hideResourceEdit();
          }
        }}
      />

      {/* 资源删除弹窗 */}
      <div>
        <AlertDialog open={!!resourceToBeDelete}>
          <AlertDialogContent className="bg-card gap-0 p-0">
            <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
              <AlertDialogTitle className="text-sm font-medium">
                确认删除
              </AlertDialogTitle>
              <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
                您即将删除资源 <b>{resourceToBeDelete?.name}</b>
                。您确定要继续吗？
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-3 px-5 py-3">
              <AlertDialogAction
                onClick={handleDeleteResource}
                className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              >
                <Check className="size-4" />
                确定
              </AlertDialogAction>
              <AlertDialogCancel
                onClick={() => {
                  showDeleteResourceConfirmation();
                }}
                className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              >
                <X className="size-4" />
                取消
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </>
  );
}
