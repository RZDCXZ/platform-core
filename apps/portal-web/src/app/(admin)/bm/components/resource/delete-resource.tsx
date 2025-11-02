"use client";

import { Check, Loader2, X } from "lucide-react";

import { useResource } from "@/app/(admin)/bm/components/use-resource";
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

export function DeleteResourceModal() {
  const {
    currentResource,
    handleDeleteResource,
    toBeDelete,
    showDeleteConfirm,
    resourceLoading,
  } = useResource();
  return (
    <AlertDialog open={!!toBeDelete}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除资源: <b>{currentResource?.name}</b>
          。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDeleteResource}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            {resourceLoading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={() => {
              showDeleteConfirm();
            }}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            <X className="size-4" />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
