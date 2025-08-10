"use client";

import { type UploadMethod, UploadUrlInput } from "@rpldy/upload-url-input";
import { useUploady } from "@rpldy/uploady";
import { LinkIcon, PenLine, UploadIcon } from "lucide-react";
import { useTheme } from "next-themes";
import { useRef, useState } from "react";

import type { UploadMediaCustomAction } from "@/components/file-upload/types";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export function UploadMedia({
  className,
  customActions,
  iconClassName,
}: {
  className?: string;
  customActions?: UploadMediaCustomAction[];
  iconClassName?: string;
}) {
  const { upload, showFileUpload } = useUploady();

  const { resolvedTheme } = useTheme();

  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const urlUploadRef = useRef<UploadMethod>(null as unknown as UploadMethod);

  const handleClickUpload = () => {
    showFileUpload();
  };

  const handleUrlUpload = () => {

    if (urlUploadRef?.current) {
      urlUploadRef.current(); //initiate upload
      setIsUrlInputOpen(false);
    }
  };

  const appendToList = (files: string[], download?: boolean) => {
    upload(files, { params: { download: download ?? false } });
  };
  return (
    <>
      <div
        className={cn(
          "bg-foreground/10 relative flex h-24 w-24 flex-col items-center justify-center rounded-xl text-gray-400 transition-colors duration-200 hover:border-none",
          className,
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center justify-center">
              <PenLine
                size={20}
                stroke={resolvedTheme === "light" ? "black" : "white"}
                className={cn("cursor-pointer", iconClassName)}
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuItem
              onClick={handleClickUpload}
              className="flex cursor-pointer items-center gap-2"
            >
              <UploadIcon size={18} />
              <span>文件</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setIsUrlInputOpen(true);
              }}
              className="flex cursor-pointer items-center gap-2"
            >
              <LinkIcon size={18} />
              <span>URL</span>
            </DropdownMenuItem>
            {customActions?.map((action, idx) => (
              <DropdownMenuItem
                key={`${idx + 1}`}
                onClick={() => {
                  action.onClick(appendToList);
                }}
                className="flex cursor-pointer items-center gap-2"
              >
                {action.icon}
                <span>{action.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <AlertDialog open={isUrlInputOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>请输入 URL</AlertDialogTitle>
          </AlertDialogHeader>
          <AlertDialogDescription>
            <UploadUrlInput
              className="file-input input-sm file-input-bordered focus:outline-0! focus:outline-offset-0! w-full transition-all"
              placeholder="请输入 URL"
              uploadRef={urlUploadRef}
            />
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                setIsUrlInputOpen(false);
              }}
            >
              取消
            </AlertDialogCancel>
            <AlertDialogAction onClick={handleUrlUpload}>
              确认
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
