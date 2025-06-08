"use client";

import { Check, X } from "lucide-react";

import { NakedCard } from "@/components/card-container";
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

import { NamespaceTree } from "./namespace-tree";
import { usePartnerProfile } from "./use-partner-profile";
import { UserTable } from "./user-table";

function PartnerProfileCard() {
  const {
    showDeleteUserConfirmation,
    userToBeDelete,
    handleDeleteUser,
    showDeleteNamespaceConfirmation,
    namespaceToBeDelete,
    handleDeleteNamespace,
  } = usePartnerProfile();

  return (
    <>
      <NakedCard
        className="bg-card min-h-0 flex-1 rounded-lg"
        data-cy="organization-table"
      >
        <div className="flex h-full items-start justify-start">
          <NamespaceTree className="border-border h-full w-[240px] shrink-0 overflow-auto border-r" />
          <UserTable className="min-w-[400px] grow" />
        </div>
      </NakedCard>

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
    </>
  );
}

export { PartnerProfileCard };
