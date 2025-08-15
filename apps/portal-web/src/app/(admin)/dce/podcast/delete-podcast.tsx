"use client";

import { Check, Loader2, X } from "lucide-react";
import { useState } from "react";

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

import { deletePodcastAction } from "./action";
import { usePodcast } from "./use-podcast";

export function DeletePodcastModal() {
  const {
    setShowDeleteModal,
    deletingPodcast,
    setDeletingPodcast,
  } = usePodcast();
  const [isDeleting, setIsDeleting] = useState(false);
  const toaster = useToast();

  const handleClose = () => {
    setShowDeleteModal(false);
    setDeletingPodcast(null);
  };

  const handleDelete = async () => {
    if (!deletingPodcast?.id) return;

    setIsDeleting(true);
    try {
      const response = await deletePodcastAction(deletingPodcast.id);
      if (response.success) {
        toaster.success("播客删除成功");
        handleClose();
      } else {
        toaster.error(response.message || "播客删除失败");
      }
    } catch {
      toaster.error("删除失败，请重试");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={!!deletingPodcast}>
      <AlertDialogContent className="bg-card gap-0 p-0">
        <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
          <AlertDialogTitle className="text-sm font-medium">
            确认删除
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-foreground/100 border-b-[0.5px] border-[#2222220D] p-5">
          您即将删除播客 <b>{deletingPodcast?.title}</b>。您确定要继续吗？
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-3 px-5 py-3">
          <AlertDialogAction
            onClick={handleDelete}
            className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
          >
            {isDeleting ? (
              <Loader2 className="animate-spin" size={16} />
            ) : (
              <Check size={16} />
            )}
            确定
          </AlertDialogAction>
          <AlertDialogCancel
            onClick={handleClose}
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
