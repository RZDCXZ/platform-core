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

import { deleteMessageAction } from "./action";
import { useMessages } from "./use-message";

export function DeleteMessageModal() {
  const { toBeDelete, showDeleteConfirm } = useMessages();
  const [isLoading, setIsLoading] = useState(false);
  const { success, error } = useToast();

  const handleDelete = async () => {
    if (toBeDelete) {
      setIsLoading(true);
      try {
        const response = await deleteMessageAction(toBeDelete.id);
        if (response.success) {
          success("消息删除成功");
          showDeleteConfirm();
        } else {
          error(response.message || "消息删除失败");
        }
      } catch {
        error("删除失败，请重试");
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
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除消息 <b>{toBeDelete?.title}</b>。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
            onClick={handleDelete}
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 size={16} className="size-4 animate-spin" />
            ) : (
              <Check size={16} className="size-4" />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
            onClick={() => {
              showDeleteConfirm();
            }}
            disabled={isLoading}
          >
            <X size={16} className="size-4" />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
