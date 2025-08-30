"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";

import { deleteResourceById } from "./action";
import { useResource } from "./use-resource";

export function ResourceDeleteDialog() {
  const {
    resourceToBeDelete,
    showDeleteResourceConfirmation
  } = useResource();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const handleDeleteResource = async () => {
    if (resourceToBeDelete) {
      setIsLoading(true);
      try {
        const response = await deleteResourceById(resourceToBeDelete.id);
        if (response.success) {
          showDeleteResourceConfirmation();
          toaster.success("资源删除成功");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };
  return (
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
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={16} />
              )}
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
  );
}
