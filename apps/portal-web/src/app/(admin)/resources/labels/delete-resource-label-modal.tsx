"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";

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
import { useToast } from "@/hooks/use-toast";

import { deleteResourceLabelAction } from "./action";
import { useResourceLabel } from "./use-resource-label";

export function DeleteResourceLabelModal() {
  const toaster = useToast();
  const { toBeDelete, setToBeDelete, showDeleteConfirm } =
    useResourceLabel();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const handleDelete = async () => {
    if (toBeDelete) {
      setIsLoading(true);
      try {
        const response = await deleteResourceLabelAction(toBeDelete.id);
        if (response.success) {
          toaster.success("资源标签删除成功");
          setToBeDelete(undefined);
        } else {
          toaster.error(response.message || "资源标签删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };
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
