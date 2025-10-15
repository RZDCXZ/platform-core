import { FILE_STATES } from "@rpldy/uploady";
import { Trash2, FileSpreadsheet } from "lucide-react";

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
  disabled = false,
}: {
  upload: Upload;
  id: string;
  onDelete: (id: string) => void;
  className?: string;
  disabled?: boolean;
}) {
  const { name, progress, url, success, state } = upload;
  const lastProgress = progress[progress.length - 1];
  if (state === FILE_STATES.FINISHED) {
    return (
      <div
        className={cn(
          "flex w-full flex-col items-center justify-center gap-3",
          className,
        )}
      >
        <FileSpreadsheet className="text-foreground/60 size-6" />
        <div className="flex items-center justify-center">
          {success && url ? (
            <a
              className="text-foreground/80 cursor-pointer text-sm no-underline"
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
          {!disabled && (
            <Button
              aria-label="Remove file"
              className="text-error/70! hover:bg-error/20!"
              variant="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(id);
              }}
              size="sm"
            >
              <Trash2 size={14} />
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (state === FILE_STATES.ERROR) {
    return (
      <div className="flex w-full flex-col items-center gap-3">
        <FileSpreadsheet className="text-foreground/60 size-5" />
        <div className="flex grow items-center justify-between">
          <div className="text-error text-sm">{name}</div>
          <Button
            aria-label="Remove file"
            className="text-error/70! hover:bg-error/20!"
            variant="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(id);
            }}
            size="sm"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-start gap-2">
      <Loading size={16} />
      <div className="w-full">
        <div className="text-sm">{name}</div>
        <Progress
          className="[&>div]:bg-primary h-0.5 leading-none"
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
  disabled,
}: {
  uploads: UploadsState;
  onDelete: (id: string) => void;
  uploadItemClassName?: string;
  disabled?: boolean;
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
          disabled={disabled}
        />
      ))}
    </div>
  );
}
