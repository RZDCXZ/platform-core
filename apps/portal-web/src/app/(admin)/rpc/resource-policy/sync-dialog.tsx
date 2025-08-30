"use client";

import { Check, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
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
import { ResourcePolicy } from "@/features/resource-policy";
import { useToast } from "@/hooks/use-toast";

import { syncResourcePolicyAction } from "./action";
import { useResourcePolicy } from "./use-resource-policy";

interface SyncDialogProps {
  open: boolean;
  resourcePolicy?: ResourcePolicy | null;
}

export function SyncDialog({ open, resourcePolicy }: SyncDialogProps) {
  const toaster = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { setShowSyncDialog, setCurrentPolicy } = useResourcePolicy();

  const handleConfirm = async () => {
    if (!resourcePolicy?.id) return;
    try {
      setLoading(true);
      const res = await syncResourcePolicyAction(resourcePolicy.id);
      if (res?.success) {
        toaster.success("同步成功");
        router.refresh();
        handleClose();
      } else {
        toaster.error("同步失败");
      }
    } catch (error) {
      toaster.error("同步失败");
      console.error("同步失败:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setShowSyncDialog(false);
    setCurrentPolicy(null);
  };

  const handleCancel = () => {
    if (!loading) {
      handleClose();
      setCurrentPolicy(null);
    }
  };

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
            确认同步
          </AlertDialogTitle>
          <AlertDialogDescription className="px-5 py-3">
            您即将同步资源 <b>{resourcePolicy?.title}</b>。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
          <AlertDialogAction
            className="rounded-lg"
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            确认
          </AlertDialogAction>
          <AlertDialogCancel
            className="rounded-lg"
            onClick={handleCancel}
            disabled={loading}
          >
            <X size={16} />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
