"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import { updateDigitalContentDraftAction } from "@/app/(admin)/dca/action";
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
import { DigitalContentDraft } from "@/features/digital-content-draft/types";
import { useToast } from "@/hooks/use-toast";

interface ResetStatusDialogProps {
  digitalContentDraft?: DigitalContentDraft;
  onClose: () => void;
}

export function ResetStatusDialog({
  digitalContentDraft,
  onClose,
}: ResetStatusDialogProps) {
  const toaster = useToast();
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (digitalContentDraft) {
      try {
        setLoading(true);
        //资源的状态变更为无状态，评审人清空，标签清空。
        const res = await updateDigitalContentDraftAction(
          digitalContentDraft.id,
          { status: null, tags: null, assignTo: null },
        );
        if (res?.success) {
          toaster.success("状态重置成功");
          onClose();
        } else {
          toaster.error("状态重置失败");
        }
      } catch (error) {
        toaster.error("状态重置失败");
        console.error("状态重置失败:", error);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <AlertDialog open={!!digitalContentDraft}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
            确认重置
          </AlertDialogTitle>
          <AlertDialogDescription className="px-5 py-3">
            确定将其状态和评审人重置？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
          <AlertDialogAction className="rounded-lg" onClick={handleReset}>
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            确认
          </AlertDialogAction>
          <AlertDialogCancel className="rounded-lg" onClick={onClose}>
            <X size={16} />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
