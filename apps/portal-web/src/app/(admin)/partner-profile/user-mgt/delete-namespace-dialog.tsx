"use client";

import { Check, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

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

import { deleteNamespaceById } from "./action";
import { usePartnerProfile } from "./use-partner-profile";

export function DeleteNamespaceDialog() {
  const toaster = useToast();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const {
    showDeleteNamespaceConfirmation,
    namespaceToBeDelete,
    selectedNamespace,
  } = usePartnerProfile();
  const handleDeleteNamespace = async () => {
    if (namespaceToBeDelete) {
      const response = await deleteNamespaceById(namespaceToBeDelete.id);
      if (response.success) {
        if (selectedNamespace?.id === namespaceToBeDelete.id) {
          const params = new URLSearchParams(searchParams?.toString() || "");
          params.delete("ns");
          router.push(`${pathname}?${params.toString()}`);
        }
        showDeleteNamespaceConfirmation();
        toaster.success("分组删除成功");
      }
    }
  };

  return (
    <AlertDialog open={!!namespaceToBeDelete}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="text-foreground h-25 p-5">
            您即将删除组织 <b>{namespaceToBeDelete?.name}</b>
            。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-border border-t px-5 py-3">
          <AlertDialogAction
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            onClick={handleDeleteNamespace}
          >
            <Check />
            确认
          </AlertDialogAction>
          <AlertDialogCancel
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            onClick={() => {
              showDeleteNamespaceConfirmation();
            }}
          >
            <X />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
