"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

import { updateMaterialAction } from "@/app/(admin)/bm/action";
import { useMaterial } from "@/app/(admin)/bm/context";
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

export function RestoreMaterialModal() {
  const {
    currentMaterial,
    setCurrentMaterial,
    restoreModalOpen,
    setRestoreModalOpen,
  } = useMaterial();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleRestore = async () => {
    if (!currentMaterial?.id) return;
    setIsLoading(true);
    try {
      const response = await updateMaterialAction(currentMaterial.id, {
        archived: false,
        archiveAt: undefined,
      });
      if (response.success) {
        toaster.success("物料恢复成功");
        setRestoreModalOpen(false);
        setCurrentMaterial(undefined);
      } else {
        toaster.error(response.message || "物料恢复失败");
      }
    } catch {
      toaster.error("恢复失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={restoreModalOpen}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认恢复
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          是否将该物料从存档状态恢复？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleRestore}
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
              setRestoreModalOpen(false);
              setCurrentMaterial(undefined);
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
