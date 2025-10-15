"use client";
import { Check, Loader2, PenLine, Plus, Trash2, X } from "lucide-react";
import Image from "next/image";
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
import { HomeComment } from "@/features/website-content";
import { cn } from "@/lib/utils";

import { useHome } from "./use-home";

export function CommentsCard({
  comment,
  index,
  disabled,
}: {
  comment: HomeComment;
  index: number;
  disabled?: boolean;
}) {
  const { handleEditComment, handleDeleteComment } = useHome();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await handleDeleteComment(index);
      setShowDeleteDialog(false);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteDialog(false);
  };

  return (
    <>
      <div className="bg-foreground/10 group relative flex size-[210px] flex-col items-center justify-between overflow-hidden rounded-lg p-4">
        <span className="w-full whitespace-normal text-wrap break-words text-start">
          {comment.content}
        </span>
        <div className="flex w-full items-center justify-start gap-2 text-sm">
          <div
            className={cn(
              "relative size-10 overflow-hidden",
              comment.imageCircle && "rounded-full",
            )}
          >
            {comment.imageUrl && (
              <Image fill src={comment.imageUrl} alt="image" objectFit="cover" />
            )}
          </div>
          <div className="flex flex-col items-start justify-between text-sm">
            <span>{comment.type}</span>
            <span>{comment.name}</span>
          </div>
        </div>
        {!disabled && (
          <div className="absolute inset-0 hidden size-full items-center justify-center gap-[22px] rounded-lg bg-black/65 text-white group-hover:flex">
            <div
              className="flex cursor-pointer flex-col items-center justify-center gap-1"
              onClick={() => handleEditComment(index, comment)}
            >
              <PenLine size={16} />
              <span className="text-xs leading-6">编辑</span>
            </div>
            <div
              className="flex cursor-pointer flex-col items-center justify-center gap-1"
              onClick={handleDeleteClick}
            >
              <Trash2 size={16} />
              <span className="text-xs leading-6">删除</span>
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={showDeleteDialog}>
        <AlertDialogContent className="bg-card gap-0 p-0">
          <AlertDialogHeader className="border-b-[0.5px] border-[#2222220D] p-5">
            <AlertDialogTitle className="text-sm font-medium">
              确认删除
            </AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription className="text-foreground/100 break-all border-b-[0.5px] border-[#2222220D] p-5">
            确定删除评价吗？
          </AlertDialogDescription>
          <AlertDialogFooter className="gap-3 px-5 py-3">
            <AlertDialogAction
              className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <Loader2 size={16} className="size-4 animate-spin" />
              ) : (
                <Check size={16} className="size-4" />
              )}
              确定
            </AlertDialogAction>
            <AlertDialogCancel
              className="h-[32px] w-[70px] gap-1.5 rounded-lg text-xs leading-[18px]"
              onClick={handleCancelDelete}
              disabled={isDeleting}
            >
              <X size={16} className="size-4" />
              取消
            </AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function AppendCard() {
  const { handleAddComment } = useHome();

  return (
    <div
      className="bg-foreground/10 group flex size-[210px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg"
      onClick={handleAddComment}
    >
      <div className="flex size-6 items-center justify-center">
        <Plus size={16} />
      </div>
      <span className="text-sm">添加</span>
    </div>
  );
}
