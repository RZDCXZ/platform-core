"use client";
import { PenLine, Plus, Trash2 } from "lucide-react";
import Image from "next/image";

import { useConfirmDialog } from "@/components/dialog";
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
  const { confirm } = useConfirmDialog();

  const handleDeleteClick = async () => {
    try {
      await confirm({
        title: "确认删除",
        description: "确定删除评价吗？",
        onConfirm: async () => {
          await handleDeleteComment(index);
        },
      });
    } catch {
      // 用户取消删除，不做处理
    }
  };

  return (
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
