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

export function ArchiveMaterialModal() {
  const {
    currentMaterial,
    setCurrentMaterial,
    archiveModalOpen,
    setArchiveModalOpen,
  } = useMaterial();
  const toaster = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleArchive = async () => {
    if (!currentMaterial?.id) return;
    setIsLoading(true);
    try {
      const response = await updateMaterialAction(currentMaterial.id, {
        archived: true,
        archiveAt: new Date(),
      });
      if (response.success) {
        toaster.success("物料存档成功");
        setArchiveModalOpen(false);
        setCurrentMaterial(undefined);
      } else {
        toaster.error(response.message || "物料存档失败");
      }
    } catch {
      toaster.error("存档失败，请重试");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AlertDialog open={archiveModalOpen}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认存档
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          是否将该物料存档？存档后不可编辑物料信息。
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleArchive}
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
              setArchiveModalOpen(false);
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
