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

import { useResourceLabel } from "./use-resource-label";

export function DeleteResourceLabelModal() {
  const { toBeDelete, showDeleteConfirm, handleDelete, isLoading } =
    useResourceLabel();

  return (
    <AlertDialog open={!!toBeDelete}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
            您即将删除标签 <b>{toBeDelete?.name}</b>。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            <Check className="size-4" />
            {isLoading ? "删除中..." : "确定"}
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={() => {
              showDeleteConfirm();
            }}
            disabled={isLoading}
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
