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
import { cn } from "@/lib/utils";

export function UploadMedia({
  className,
  customActions,
}: {
  className?: string;
  customActions?: UploadMediaCustomAction[];
}) {
  const { upload, showFileUpload } = useUploady();

  const { resolvedTheme } = useTheme();

  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const urlUploadRef = useRef<UploadMethod>(null as unknown as UploadMethod);

  const handleClickUpload = () => {
    showFileUpload();
  };

  const handleUrlUpload = () => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- uploadRef 可能为 null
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
          "relative flex h-24 w-24 cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 text-gray-400 transition-colors duration-200 hover:border-none",
          className,
        )}
      >
        <PenLine
          size={20}
          stroke={resolvedTheme === "light" ? "black" : "white"}
        />

        {/* 蒙板 */}
        <div className="absolute left-0 top-0 size-full rounded-lg bg-black/50 opacity-0 transition-opacity duration-300 hover:opacity-100">
          <div className="flex h-full items-center justify-center">
            <div className="flex flex-col items-start gap-2 text-sm text-white">
              <div
                className="hover:text-primary flex cursor-pointer items-center gap-1"
                onClick={handleClickUpload}
              >
                <UploadIcon size={18} />
                文件
              </div>
              <div
                className="hover:text-primary flex cursor-pointer items-center gap-1"
                onClick={() => {
                  setIsUrlInputOpen(true);
                }}
              >
                <LinkIcon size={18} />
                URL
              </div>
              {customActions?.map((action, idx) => (
                <div
                  className="hover:text-primary flex cursor-pointer items-center gap-1"
                  key={`${idx + 1}`}
                  onClick={() => {
                    action.onClick(appendToList);
                  }}
                >
                  {action.icon}
                  {action.label}
                </div>
              ))}
            </div>
          </div>
        </div>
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
