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
import { type Label } from "@/features/label";
import { useToast } from "@/hooks/use-toast";

import { deleteLabelAction } from "./action";

interface DeleteLabelModalProps {
  label?: Label;
  onClose: () => void;
  onDeleteSuccess: () => void;
}

export function DeleteLabelModal({
  label,
  onClose,
  onDeleteSuccess,
}: DeleteLabelModalProps) {
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    if (label) {
      setIsLoading(true);
      try {
        const response = await deleteLabelAction(label.id);
        if (response.success) {
          toaster.success("Label删除成功");
          onDeleteSuccess();
        } else {
          toaster.error(response.message || "Label删除失败");
        }
      } catch {
        toaster.error("删除失败，请重试");
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <AlertDialog open={!!label}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除Label <b>{label?.name}</b>。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDelete}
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
            onClick={onClose}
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
