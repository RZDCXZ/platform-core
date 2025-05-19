import { FILE_STATES } from "@rpldy/uploady";
import { Paperclip, Trash } from "lucide-react";

import type { Upload, UploadsState } from "@/components/file-upload/types";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

// 单个上传项组件
function UploadItem({
  upload,
  id,
  onDelete,
  className,
}: {
  upload: Upload;
  id: string;
  onDelete: (id: string) => void;
  className?: string;
}) {
  const { name, progress, url, success, state } = upload;
  const lastProgress = progress[progress.length - 1];
  if (state === FILE_STATES.FINISHED) {
    return (
      <div
        className={cn(
          "flex w-full items-center justify-start gap-2",
          className,
        )}
      >
        <Paperclip className="flex-none" size={14} />
        <div className="flex grow items-center justify-between">
          {success && url ? (
            <a
              className="cursor-pointer text-sm no-underline"
              color="primary"
              href={url}
              target="_blank"
              rel="noopener"
            >
              {name}
            </a>
          ) : (
            <div className="text-error text-sm">{name}</div>
          )}
          <Button
            aria-label="Remove file"
            className="!text-error/70 hover:!bg-error/20"
            color="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(id);
            }}
            size="sm"
          >
            <Trash size={14} />
          </Button>
        </div>
      </div>
    );
  }

  if (state === FILE_STATES.ERROR) {
    return (
      <div className="flex w-full items-center justify-start gap-2">
        <Paperclip className="flex-none" size={14} />
        <div className="flex grow items-center justify-between">
          <div className="text-error text-sm">{name}</div>
          <Button
            aria-label="Remove file"
            className="!text-error/70 hover:!bg-error/20"
            color="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(id);
            }}
            size="sm"
          >
            <Trash size={14} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full items-start justify-start gap-2">
      <Loading color="primary" />
      <div className="w-full">
        <div className="text-sm">{name}</div>
        <Progress
          className="h-0.5 leading-none"
          color="primary"
          max={100}
          value={lastProgress}
        />
      </div>
    </div>
  );
}

// 上传进度列表
export function FileList({
  uploads,
  onDelete,
  uploadItemClassName,
}: {
  uploads: UploadsState;
  onDelete: (id: string) => void;
  uploadItemClassName?: string;
}) {
  return (
    <div className="space-y-2 py-2">
      {Object.entries(uploads).map(([id, upload]) => (
        <UploadItem
          className={uploadItemClassName}
          id={id}
          key={id}
          onDelete={onDelete}
          upload={upload}
        />
      ))}
    </div>
  );
}
