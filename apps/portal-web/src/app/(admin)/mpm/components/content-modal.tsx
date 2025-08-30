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

import { ContentRenderer } from "./content-renderer";

interface DetailModalProps {
  content?: string;
  html?: string;
  markdown?: string;
  modalTitle: string;
}

export function ContentModal({
  content,
  html,
  markdown,
  modalTitle,
}: DetailModalProps) {
  const hasContent = content || html || markdown;
  const shouldShow = hasContent && content !== "-";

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
          <ContentRenderer
            content={content}
            html={html}
            markdown={markdown}
            className="break-words text-sm"
            truncate={false}
          />
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
