"use client";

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
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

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
      <Card className="bg-base-100" data-cy="organization-table">
        <CardContent className="p-0">
          <div className="flex items-start justify-start overflow-x-auto">
            <NamespaceTree className="h-full w-[200px] shrink-0" />
            <Separator
              className="mx-4 min-h-[630px] shrink-0"
              orientation="vertical"
            />
            <UserTable className="min-w-[400px] grow" />
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!userToBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除用户 <b>{userToBeDelete?.nickname}</b>。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showDeleteUserConfirmation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteUser}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!namespaceToBeDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除</AlertDialogTitle>
            <AlertDialogDescription>
              您即将删除组织 <b>{namespaceToBeDelete?.name}</b>
              。您确定要继续吗？
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                showDeleteNamespaceConfirmation();
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteNamespace}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export { PartnerProfileCard };
