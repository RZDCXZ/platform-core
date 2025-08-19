"use client";

import { Eye, X } from "lucide-react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface DetailModalProps {
  content: string;
  modalTitle: string;
}

export function ContentModal({ content, modalTitle }: DetailModalProps) {
  const shouldShow = content && content !== "-";

  if (!shouldShow) return null;

  return (
    <AlertDialog>
      <Tooltip>
        <TooltipTrigger asChild>
          <AlertDialogTrigger asChild>
            <Eye className="ml-1 size-4 cursor-pointer" />
          </AlertDialogTrigger>
        </TooltipTrigger>
        <TooltipContent>
          <p>详细信息</p>
        </TooltipContent>
      </Tooltip>
      <AlertDialogContent className="flex h-[600px] max-h-none w-[460px] max-w-none flex-col !gap-0 !p-0">
        <AlertDialogHeader className="border-border-table flex flex-shrink-0 flex-row items-center justify-between border-b-[0.5px] px-5 py-3">
          <AlertDialogTitle className="text-foreground/80 text-sm font-normal">
            {modalTitle}
          </AlertDialogTitle>
          <AlertDialogCancel className="h-6 w-6 cursor-pointer border-none p-0 !shadow-none">
            <X className="size-4" />
          </AlertDialogCancel>
        </AlertDialogHeader>
        <div className="min-h-0 flex-1 overflow-y-auto p-5">
          <p className="text-foreground/80 whitespace-pre-wrap break-words text-sm leading-relaxed">
            {content}
          </p>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
