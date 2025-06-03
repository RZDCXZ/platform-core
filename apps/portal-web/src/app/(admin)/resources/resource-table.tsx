"use client";

import { Check, X } from "lucide-react";

import { ResourceTopicTableToolbar } from "@/app/(admin)/resources/resource-topic-toolbar.tsx";
import { NakedCard } from "@/components/card-container";
import { ControlledDataTable } from "@/components/data-table";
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
import { stringToSortingState } from "@/helpers/search";

import { getResourceColumns } from "./resource-columns";
import { useResource } from "./use-resource";

function ResourceTable() {
  const {
    resource,
    resourceToBeDelete,
    handleDeleteResource,
    showDeleteResourceConfirmation,
    handlePageChange,
    handleSortChange,
    sorting,
    pageIndex,
    pageSize,
    total,
  } = useResource();

  const resourceColumns = getResourceColumns({
    onDelete: showDeleteResourceConfirmation,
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
            toolbarComponent={ResourceTopicTableToolbar}
          />
        </div>
      </NakedCard>

      <AlertDialog open={!!resourceToBeDelete}>
        <AlertDialogContent className="bg-card gap-0 p-0">
          <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
            <AlertDialogTitle className="text-sm font-medium">
              确认删除
            </AlertDialogTitle>
            <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
              您即将删除资源 <b>{resourceToBeDelete?.name}</b>。您确定要继续吗？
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
    </>
  );
}

export { ResourceTable };
