"use client";

import { UploadUrlInput } from "@rpldy/upload-url-input";
import { FILE_STATES, useUploady } from "@rpldy/uploady";
import {
  Edit3,
  Eye,
  Image,
  LinkIcon,
  Loader2,
  Trash,
  UploadIcon,
  X,
} from "lucide-react";
import { useRef, useState } from "react";

import { cn } from "../../../helpers";
import { Button } from "../../button";
import {
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
} from "../../dropdown";
import { FilePreview } from "../../file-preview";
import { Modal, ModalActions, ModalBody, ModalHeader } from "../../modal";
import { useFileUpload } from "../use-file-upload";

import type { Upload, UploadMediaCustomAction, UploadsState } from "../types";

function MediaCard({
  id,
  upload,
  onDelete,
  className,
  customActions,
}: {
  id: string;
  upload: Upload;
  onDelete: (id: string) => void;
  className?: string;
  customActions?: UploadMediaCustomAction[];
}) {
  const { url, state, success } = upload;
  const [showPreview, setShowPreview] = useState(false);
  const { setReplaceFileId } = useFileUpload();

  const { showFileUpload, upload: uploadAction } = useUploady();
  const handleClickUpload = () => {
    setReplaceFileId(id);
    showFileUpload();
  };

  const urlInputModalRef = useRef<HTMLDialogElement | null>(null);
  const urlUploadRef = useRef(null);

  const handleUrlUpload = () => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- uploadRef 可能为 null
    if (urlUploadRef?.current) {
      setReplaceFileId(id);
      // @ts-expect-error -- UploadUrlInput 的内部逻辑
      urlUploadRef.current(); //initiate upload
      urlInputModalRef.current?.close();
    }
  };

  const appendToList = (files: string[], download?: boolean) => {
    uploadAction(files, { params: { download: download ?? false } });
  };

  return (
    <>
      <div
        className={cn(
          "ui-relative ui-w-24 ui-h-24 ui-border ui-border-border ui-rounded-md ui-overflow-visible ui-group ui-bg-muted/20",
          {
            "ui-border-error": state === FILE_STATES.ERROR,
            "ui-border-border": state !== FILE_STATES.ERROR,
          },
          className,
        )}
      >
        {/* 缩略图或占位图 */}
        {success && url ? (
          <FilePreview
            className="ui-size-full"
            controllPreview
            file={url}
            onClosePreview={() => {
              setShowPreview(false);
            }}
            showPreview={showPreview}
            thumbnailClassName="ui-w-full ui-h-full ui-object-cover"
          />
        ) : (
          <div className="ui-text-muted ui-flex ui-size-full ui-items-center ui-justify-center">
            <Image size={24} />
          </div>
        )}

        {/* 遮罩操作栏 */}
        <div className="ui-absolute ui-inset-0 ui-overflow-visible ui-bg-black/30 ui-opacity-0 ui-transition group-hover:ui-opacity-100">
          <div className="ui-flex ui-h-full ui-items-center ui-justify-center ui-gap-2 ui-text-sm">
            <Eye
              className="ui-cursor-pointer !ui-text-white"
              onClick={() => {
                setShowPreview(true);
              }}
              size={18}
            />
            <Dropdown hover={false}>
              <DropdownToggle button={false}>
                <Edit3 className="ui-cursor-pointer !ui-text-white" size={18} />
              </DropdownToggle>
              <DropdownMenu className="ui-z-50 ui-w-fit">
                <DropdownItem className="ui-text-nowrap">
                  <div
                    className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1 ui-text-nowrap"
                    onClick={handleClickUpload}
                  >
                    <UploadIcon size={18} />
                    <div className="ui-text-nowrap">文件</div>
                  </div>
                </DropdownItem>
                <DropdownItem>
                  <div
                    className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1"
                    onClick={() => {
                      urlInputModalRef.current?.showModal();
                    }}
                  >
                    <LinkIcon size={18} />
                    <div className="ui-text-nowrap">URL</div>
                  </div>
                </DropdownItem>
                {customActions?.map((action, idx) => (
                  <DropdownItem key={`${idx + 1}`}>
                    <div
                      className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1"
                      onClick={() => {
                        setReplaceFileId(id);
                        action.onClick(appendToList);
                      }}
                    >
                      {action.icon}
                      <div className="ui-text-nowrap">{action.label}</div>
                    </div>
                  </DropdownItem>
                ))}
                <DropdownItem>
                  <div
                    className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1"
                    onClick={() => {
                      onDelete(id);
                    }}
                  >
                    <Trash
                      className="ui-cursor-pointer ui-text-error"
                      size={18}
                    />
                    <div className="ui-text-nowrap ui-text-error">删除</div>
                  </div>
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>

        {/* 状态图标 */}
        {state === FILE_STATES.UPLOADING ? (
          <div className="ui-absolute ui-inset-0 ui-flex ui-items-center ui-justify-center ui-bg-black/30">
            <Loader2 className="ui-animate-spin ui-text-primary" size={20} />
          </div>
        ) : null}
      </div>
      <Modal ref={urlInputModalRef}>
        <form method="dialog">
          <Button
            aria-label="Close modal"
            className="ui-absolute ui-right-2 ui-top-2"
            color="ghost"
            shape="circle"
            size="sm"
          >
            <X className="ui-h-4" />
          </Button>
        </form>
        <ModalHeader className="-ui-mt-2 !ui-text-base">请输入 URL</ModalHeader>
        <ModalBody>
          <UploadUrlInput
            className="ui-file-input ui-input-sm ui-file-input-bordered ui-w-full ui-transition-all focus:!ui-outline-offset-0 focus:!outline-0"
            placeholder="请输入 URL"
            // @ts-expect-error -- 历史遗留问题，暂时忽略
            uploadRef={urlUploadRef}
          />
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button size="sm">取消</Button>
          </form>
          <Button color="primary" onClick={handleUrlUpload} size="sm">
            确定
          </Button>
        </ModalActions>
      </Modal>
    </>
  );
}

export function MediaCardList({
  uploads,
  onDelete,
  uploadItemClassName,
  customActions,
}: {
  uploads: UploadsState;
  onDelete: (id: string) => void;
  uploadItemClassName?: string;
  customActions?: UploadMediaCustomAction[];
}) {
  return (
    <div className="ui-flex ui-flex-wrap ui-gap-3">
      {Object.entries(uploads).map(([id, upload]) => (
        <MediaCard
          className={uploadItemClassName}
          customActions={customActions}
          id={id}
          key={id}
          onDelete={onDelete}
          upload={upload}
        />
      ))}
    </div>
  );
}
