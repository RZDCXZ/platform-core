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

import { deletePartnerById } from "./action";
import { usePartners } from "./use-partners";

export function DeletePartnerModal() {
  const {
    partnerToBeDelete,
    setPartnerToBeDelete,
    showDeletePartnerConfirmation
  } = usePartners();

  const toaster = useToast();

  const handleDeletePartner = async () => {
    if (partnerToBeDelete) {
      const response = await deletePartnerById(partnerToBeDelete.id);
      if (response.success) {
        setPartnerToBeDelete(undefined);
        toaster.success("合作伙伴删除成功");
        showDeletePartnerConfirmation();
      }
    }
  };
  return (
    <AlertDialog open={!!partnerToBeDelete}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="px-5 py-3">
            您即将删除合作伙伴 <b>{partnerToBeDelete?.name}</b>
            。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
          <AlertDialogAction
            className="rounded-lg"
            onClick={handleDeletePartner}
          >
            <Check size={16} />
            确认
          </AlertDialogAction>
          <AlertDialogCancel
            className="rounded-lg"
            onClick={() => {
              showDeletePartnerConfirmation();
            }}
          >
            <X size={16} />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
