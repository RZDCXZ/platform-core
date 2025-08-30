"use client";

import { Check, X } from "lucide-react";
import { useRouter } from "next/navigation";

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

import { deleteLicenseImportRecordById } from "./action";
import { useLicense } from "./use-license";

export function LicenseDeleteDialog() {
  const toaster = useToast();
  const router = useRouter();
  const { showDeleteLicenseRecordConfirmation, licenseRecordToBeDelete } =
    useLicense();

  const handleDeleteLicenseRecord = async () => {
    if (licenseRecordToBeDelete) {
      const response = await deleteLicenseImportRecordById(
        licenseRecordToBeDelete.id,
      );
      if (response.success) {
        showDeleteLicenseRecordConfirmation();
        toaster.success("入网许可记录删除成功");
        router.refresh();
      } else {
        toaster.error(response.message || "入网许可记录删除失败");
      }
    }
  };

  return (
    <AlertDialog open={!!licenseRecordToBeDelete}>
      <AlertDialogContent className="gap-0 p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-border border-b px-5 py-4 text-sm font-medium">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="border-border text-foreground h-25 border-b p-5">
            您即将删除入网许可导入任务{" "}
            <b>{licenseRecordToBeDelete?.filename}</b>
            。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDeleteLicenseRecord}
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
          >
            <Check className="size-4" />
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={() => {
              showDeleteLicenseRecordConfirmation();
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
