"use client";

import { type UploadMethod, UploadUrlInput } from "@rpldy/upload-url-input";
import { FILE_STATES, useUploady } from "@rpldy/uploady";
import {
  Edit3,
  Eye,
  Image,
  LinkIcon,
  Loader2,
  Trash,
  UploadIcon,
} from "lucide-react";
import { useRef, useState } from "react";

import { FilePreview } from "@/components/file-preview";
import type {
  Upload,
  UploadMediaCustomAction,
  UploadsState,
} from "@/components/file-upload/types";
import { useFileUpload } from "@/components/file-upload/use-file-upload";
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

function MediaCard({
  id,
  upload,
  onDelete,
  className,
  previewClassName,
  fileThumbnailClassName,
  filePreviewClassName,
  customActions,
  iconClassName,
  overlayClassName,
  disabled = false,
}: {
  id: string;
  upload: Upload;
  onDelete: (id: string) => void;
  className?: string;
  previewClassName?: string;
  fileThumbnailClassName?: string;
  filePreviewClassName?: string;
  customActions?: UploadMediaCustomAction[];
  iconClassName?: string;
  overlayClassName?: string;
  disabled?: boolean;
}) {
  const { url, state, success } = upload;
  const [showPreview, setShowPreview] = useState(false);
  const { setReplaceFileId } = useFileUpload();

  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const { showFileUpload, upload: uploadAction } = useUploady();
  const handleClickUpload = () => {
    setReplaceFileId(id);
    showFileUpload();
  };

  const urlUploadRef = useRef<UploadMethod>(null as unknown as UploadMethod);

  const handleUrlUpload = () => {

    if (urlUploadRef?.current) {
      setReplaceFileId(id);
      urlUploadRef.current(); //initiate upload
      setIsUrlInputOpen(false);
    }
  };

  const appendToList = (files: string[], download?: boolean) => {
    uploadAction(files, { params: { download: download ?? false } });
  };

  return (
    <>
      <div
        className={cn(
          "border-border bg-muted/20 group relative size-14 overflow-visible rounded-xl border",
          {
            "border-error": state === FILE_STATES.ERROR,
            "border-border": state !== FILE_STATES.ERROR,
          },
          className,
        )}
      >
        {/* 缩略图或占位图 */}
        {success && url ? (
          <FilePreview
            className={cn("size-full", previewClassName)}
            controllPreview
            file={url}
            onClosePreview={() => {
              setShowPreview(false);
            }}
            showPreview={showPreview}
            thumbnailClassName="object-cover"
            fileThumbnailClassName={fileThumbnailClassName}
            filePreviewClassName={filePreviewClassName}
          />
        ) : (
          <div className="text-muted flex size-full items-center justify-center">
            <Image size={24} />
          </div>
        )}

        {/* 遮罩操作栏 */}
        <div className={cn("absolute inset-0 overflow-visible rounded-xl bg-black/30 opacity-0 transition group-hover:opacity-100", overlayClassName)}>
          <div className="flex h-full items-center justify-center gap-2 text-sm">
            <Eye
              className={cn("text-white! cursor-pointer", iconClassName)}
              onClick={() => {
                setShowPreview(true);
              }}
              size={18}
            />
            { !disabled && (
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <Edit3 className={cn("text-white! cursor-pointer", iconClassName)} size={18} />
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem
                    className="cursor-pointer text-nowrap"
                    onClick={handleClickUpload}
                  >
                    <div className="flex items-center gap-1 text-nowrap">
                      <UploadIcon size={18} />
                      <div className="text-nowrap">文件</div>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => {
                      setIsUrlInputOpen(true);
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <LinkIcon size={18} />
                      <div className="text-nowrap">URL</div>
                    </div>
                  </DropdownMenuItem>
                  {customActions?.map((action, idx) => (
                    <DropdownMenuItem
                      key={`${idx + 1}`}
                      className="cursor-pointer"
                      onClick={() => {
                        setReplaceFileId(id);
                        action.onClick(appendToList);
                      }}
                    >
                      <div className="flex items-center gap-1">
                        {action.icon}
                        <div className="text-nowrap">{action.label}</div>
                      </div>
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuItem
                    className="cursor-pointer"
                    onClick={() => {
                      onDelete(id);
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <Trash className="text-error" size={18} />
                      <div className="text-error text-nowrap">删除</div>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        {/* 状态图标 */}
        {state === FILE_STATES.UPLOADING ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30">
            <Loader2 className="text-primary animate-spin" size={20} />
          </div>
        ) : null}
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

export function MediaCardList({
  uploads,
  onDelete,
  uploadItemClassName,
  uploadItemPreviewClassName,
  fileThumbnailClassName,
  filePreviewClassName,
  customActions,
  iconClassName,
  overlayClassName,
  disabled = false,
}: {
  uploads: UploadsState;
  onDelete: (id: string) => void;
  uploadItemClassName?: string;
  uploadItemPreviewClassName?: string;
  fileThumbnailClassName?: string;
  filePreviewClassName?: string;
  customActions?: UploadMediaCustomAction[];
  iconClassName?: string;
  overlayClassName?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {Object.entries(uploads).map(([id, upload]) => (
        <MediaCard
          className={uploadItemClassName}
          previewClassName={uploadItemPreviewClassName}
          fileThumbnailClassName={fileThumbnailClassName}
          filePreviewClassName={filePreviewClassName}
          iconClassName={iconClassName}
          overlayClassName={overlayClassName}
          customActions={customActions}
          id={id}
          key={id}
          onDelete={onDelete}
          upload={upload}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
