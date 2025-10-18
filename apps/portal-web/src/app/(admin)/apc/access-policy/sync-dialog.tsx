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
import { AccessPolicy } from "@/features/access-policy";
import { useToast } from "@/hooks/use-toast";

import { syncAccessPolicyAction } from "./action";
import { useAccessPolicy } from "./use-access-policy";

interface SyncDialogProps {
  open: boolean;
  accessPolicy?: AccessPolicy | null;
}

export function SyncDialog({ open, accessPolicy }: SyncDialogProps) {
  const toaster = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { setShowSyncDialog, setCurrentPolicy } = useAccessPolicy();

  const handleConfirm = async () => {
    if (!accessPolicy?.id) return;
    try {
      setLoading(true);
      const res = await syncAccessPolicyAction(accessPolicy.id);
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

  const displayName =
    accessPolicy?.resource ||
    accessPolicy?.virtualDevice?.name ||
    accessPolicy?.deviceSeries?.seriesName ||
    accessPolicy?.scopeCharacter?.name ||
    "--";

  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
            确认同步
          </AlertDialogTitle>
          <AlertDialogDescription className="px-5 py-3">
            您即将同步访问策略 <b>{displayName}</b>。您确定要继续吗？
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
