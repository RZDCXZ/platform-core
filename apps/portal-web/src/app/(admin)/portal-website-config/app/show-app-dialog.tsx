import { Check, Loader2, X } from "lucide-react";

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

import { useEditPortalAppList } from "./use-edit-app";

export function ShowAppListModal() {

  const {
    showInListModal,
    setShowInListModal,
    appInfo,
    handleShowInList,
    isLoading
  } = useEditPortalAppList();

  return (
    <AlertDialog open={showInListModal}>
      <AlertDialogContent className="p-0">
        <AlertDialogHeader>
          <AlertDialogTitle className="border-separate border-b-[0.5px] px-5 py-4 text-sm">
            {appInfo?.showInList ? "下架确认" : "上架确认"}
          </AlertDialogTitle>
          <AlertDialogDescription className="px-5 py-3">
            {appInfo?.showInList
              ? `确认将 ${appInfo?.name} 下架吗？`
              : `确认将 ${appInfo?.name} 上架吗？`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="border-separate gap-3 border-t-[0.5px] px-5 py-3">
          <AlertDialogAction
            onClick={handleShowInList}
            className="rounded-lg"
          >
            {isLoading ? (
              <Loader2 size={16} className="size-4 animate-spin" />
            ) : (
              <Check size={16} className="size-4" />
            )}
            确认
          </AlertDialogAction>
          <AlertDialogCancel
            className="rounded-lg"
            onClick={() => setShowInListModal(false)}
          >
            <X size={16} />
            取消
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
