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

import { deleteUserById } from "./action";
import { usePartnerProfile } from "./use-partner-profile";

export function DeleteUserDialog() {
  const toaster = useToast();
  const { showDeleteUserConfirmation, userToBeDelete } = usePartnerProfile();
  const handleDeleteUser = async () => {
    if (userToBeDelete) {
      const response = await deleteUserById(userToBeDelete.id);
      if (response.success) {
        showDeleteUserConfirmation();
        toaster.success("用户删除成功");
      }
    }
  };

  return (
    <AlertDialog open={!!userToBeDelete}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-border text-foreground/80 border-b px-5 py-3 text-sm font-medium">
            确认删除
          </AlertDialogTitle>
          <AlertDialogDescription className="text-foreground h-25 p-5">
            您即将删除用户 <b>{userToBeDelete?.nickname}</b>。您确定要继续吗？
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-border border-t px-5 py-3">
          <AlertDialogAction
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            onClick={handleDeleteUser}
          >
            <Check />
            确认
          </AlertDialogAction>
          <AlertDialogCancel
            className="w-17 leading-4.5 h-8 cursor-pointer gap-1.5 rounded-lg text-xs"
            onClick={() => {
              showDeleteUserConfirmation();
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
