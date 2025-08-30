"use client";

import { Check, X } from "lucide-react";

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

import { deleteErpSyncRecordById } from "./action";
import { useErpSync } from "./use-erp-sync";

export function DeleteConfirmationDialog() {
  const toaster = useToast();
  const { erpSyncRecordToBeDelete, showDeleteErpSyncRecordConfirmation } =
    useErpSync();

  const handleDeleteERPSync = async () => {
    if (erpSyncRecordToBeDelete) {
      const response = await deleteErpSyncRecordById(
        erpSyncRecordToBeDelete.id,
      );
      if (response.success) {
        showDeleteErpSyncRecordConfirmation();
        toaster.success("ERP 数据同步任务删除成功");
      }
    }
  };

  return (
    <AlertDialog open={!!erpSyncRecordToBeDelete}>
      <AlertDialogContent className="gap-0 p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-border border-b px-5 py-4 text-sm font-medium">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="border-border text-foreground h-25 border-b p-5">
            您即将删除 ERP 数据同步任务{" "}
            <b>{erpSyncRecordToBeDelete?.filename}</b>
            。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDeleteERPSync}
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
          >
            <Check className="size-4" />
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={() => {
              showDeleteErpSyncRecordConfirmation();
            }}
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
          >
            <X className="size-4" />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
