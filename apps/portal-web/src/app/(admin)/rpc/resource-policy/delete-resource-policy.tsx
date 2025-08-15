"use client";

import { Check, Loader2, X } from "lucide-react";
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

import { deleteResourcePolicyAction } from "./action";
import { useResourcePolicy } from "./use-resource-policy";

export function DeleteResourcePolicyModal() {
  const {
    setShowDeleteModal,
    deletingResourcePolicy,
    setDeletingResourcePolicy
  } = useResourcePolicy();
  const [isDeleting, setIsDeleting] = useState(false);
  const toaster = useToast();
  const handleClose = () => {
    setShowDeleteModal(false);
    setDeletingResourcePolicy(null);
  };
  const handleDelete = async () => {
    if (!deletingResourcePolicy?.id) return;
    setIsDeleting(true);
    try {
      const response = await deleteResourcePolicyAction(
        deletingResourcePolicy.id
      );
      if (response.success) {
        toaster.success("访问策略删除成功");
        handleClose();
      } else {
        toaster.error(response.message || "访问策略删除失败");
      }
    } catch {
      toaster.error("删除失败，请重试");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={!!deletingResourcePolicy}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除 <b>{deletingResourcePolicy?.displayName}</b>。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDelete}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            {isDeleting ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={handleClose}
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
