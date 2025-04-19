import { FILE_STATES } from "@rpldy/uploady";
import { Paperclip, Trash } from "lucide-react";

import { cn } from "../../../helpers";
import { Button } from "../../button";
import { Link } from "../../link";
import { Loading } from "../../loading";
import { Progress } from "../../progress";
import type { Upload, UploadsState } from "../types";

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
          "ui-flex ui-w-full ui-justify-start ui-items-center ui-gap-2",
          className,
        )}
      >
        <Paperclip className="ui-flex-none" size={14} />
        <div className="ui-flex-grow ui-flex ui-justify-between ui-items-center">
          {success && url ? (
            <Link
              className="ui-text-sm ui-no-underline ui-cursor-pointer"
              color="primary"
              href={url}
              target="_blank"
            >
              {name}
            </Link>
          ) : (
            <div className="ui-text-sm ui-text-error">{name}</div>
          )}
          <Button
            aria-label="Remove file"
            className="!text-error/70 hover:!bg-error/20"
            color="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(id);
            }}
            shape="square"
            size="xs"
          >
            <Trash size={14} />
          </Button>
        </div>
      </div>
    );
  }

  if (state === FILE_STATES.ERROR) {
    return (
      <div className="ui-flex ui-w-full ui-justify-start ui-items-center ui-gap-2">
        <Paperclip className="ui-flex-none" size={14} />
        <div className="ui-flex-grow ui-flex ui-justify-between ui-items-center">
          <div className="ui-text-sm ui-text-error">{name}</div>
          <Button
            aria-label="Remove file"
            className="!text-error/70 hover:!bg-error/20"
            color="ghost"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(id);
            }}
            shape="square"
            size="xs"
          >
            <Trash size={14} />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="ui-flex ui-w-full ui-justify-start ui-items-start ui-gap-2">
      <Loading color="primary" size="xs" />
      <div className="ui-w-full">
        <div className="ui-text-sm">{name}</div>
        <Progress
          className="ui-h-0.5 ui-leading-none"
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
    <div className="ui-py-2 ui-space-y-2">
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
