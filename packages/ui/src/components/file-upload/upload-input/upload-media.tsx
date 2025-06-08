"use client";

import { UploadUrlInput } from "@rpldy/upload-url-input";
import { useUploady } from "@rpldy/uploady";
import { LinkIcon, PlusIcon, UploadIcon, X } from "lucide-react";
import { useRef } from "react";

import { cn } from "../../../helpers";
import { Button } from "../../button";
import { Modal, ModalActions, ModalBody, ModalHeader } from "../../modal";

import type { UploadMediaCustomAction } from "../types";

export function UploadMedia({
  className,
  customActions,
}: {
  className?: string;
  customActions?: UploadMediaCustomAction[];
}) {
  const { upload, showFileUpload } = useUploady();
  const urlInputModalRef = useRef<HTMLDialogElement | null>(null);
  const urlUploadRef = useRef(null);

  const handleClickUpload = () => {
    showFileUpload();
  };

  const handleUrlUpload = () => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- uploadRef 可能为 null
    if (urlUploadRef?.current) {
      // @ts-expect-error -- UploadUrlInput 的内部逻辑
      urlUploadRef.current(); //initiate upload
      urlInputModalRef.current?.close();
    }
  };

  const appendToList = (files: string[], download?: boolean) => {
    upload(files, { params: { download: download ?? false } });
  };
  return (
    <>
      <div
        className={cn(
          "ui-relative ui-flex ui-flex-col ui-items-center ui-justify-center ui-w-24 ui-h-24 ui-border-2 ui-border-dashed ui-border-gray-300 ui-rounded-lg ui-cursor-pointer hover:ui-border-none ui-text-gray-400 ui-transition-colors ui-duration-200",
          className,
        )}
      >
        <PlusIcon className="ui-mb-1" size={24} />
        <span className="ui-text-sm">上传</span>

        {/* 蒙板 */}
        <div className="ui-absolute ui-left-0 ui-top-0 ui-size-full ui-rounded-lg ui-bg-black/50 ui-opacity-0 ui-transition-opacity ui-duration-300 hover:ui-opacity-100">
          <div className="ui-flex ui-h-full ui-items-center ui-justify-center">
            <div className="ui-flex ui-flex-col ui-items-start ui-gap-2 ui-text-sm ui-text-white">
              <div
                className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1 hover:ui-text-primary"
                onClick={handleClickUpload}
              >
                <UploadIcon size={18} />
                文件
              </div>
              <div
                className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1 hover:ui-text-primary"
                onClick={() => {
                  urlInputModalRef.current?.showModal();
                }}
              >
                <LinkIcon size={18} />
                URL
              </div>
              {customActions?.map((action, idx) => (
                <div
                  className="ui-flex ui-cursor-pointer ui-items-center ui-gap-1 hover:ui-text-primary"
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
