"use client";

import type { ReactNode } from "react";
import { useRef } from "react";

import { X } from "lucide-react";

import { Button } from "../../button";
import { Modal, ModalActions, ModalBody, ModalHeader } from "../../modal";

interface EditableCellCustomFormProps {
  title: string;
  onSubmit: () => boolean | Promise<boolean>;
  onEdit?: () => void;
  renderView: () => ReactNode;
  renderEdit: () => ReactNode;
}

export function EditableCellCustomForm({
  title,
  onSubmit,
  onEdit,
  renderView,
  renderEdit,
}: EditableCellCustomFormProps) {
  const detailModelRef = useRef<HTMLDialogElement>(null);
  const editModalRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <div className="ui-w-full ui-h-full">
        <div className="ui-flex ui-items-center ui-justify-start ui-gap-1">
          <Button
            onClick={() => detailModelRef.current?.showModal()}
            variant="link"
          >
            查看
          </Button>
          <Button
            onClick={() => {
              onEdit?.();
              editModalRef.current?.showModal();
            }}
            variant="link"
          >
            编辑
          </Button>
        </div>
      </div>
      <Modal
        backdrop
        className="!ui-w-[800px] !ui-max-w-[800px]"
        ref={detailModelRef}
      >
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
        <ModalHeader className="ui-font-bold ui-sticky">{title}</ModalHeader>
        <ModalBody className="ui-whitespace-pre-line">{renderView()}</ModalBody>
      </Modal>
      <Modal
        backdrop
        className="!ui-w-[800px] !ui-max-w-[800px]"
        ref={editModalRef}
      >
        <form
          onSubmit={async () => {
            const shouldClose = await onSubmit();
            if (shouldClose) {
              editModalRef.current?.close();
            }
          }}
        >
          <form method="dialog">
            <Button
              aria-label="Close modal"
              className="ui-absolute ui-right-2 ui-top-2"
              color="ghost"
              data-cy="delete-confirmation-cancel"
              onClick={() => {
                onEdit?.();
              }}
              shape="circle"
              size="sm"
            >
              <X className="ui-h-4" />
            </Button>
          </form>
          <ModalHeader className="ui-font-bold">编辑{title}</ModalHeader>
          <ModalBody>{renderEdit()}</ModalBody>
          <ModalActions>
            <form method="dialog">
              <Button
                color="error"
                data-cy="delete-confirmation-cancel"
                onClick={() => {
                  onEdit?.();
                }}
                size="sm"
              >
                取消
              </Button>
            </form>
            <Button
              color="primary"
              data-cy="delete-confirmation"
              size="sm"
              type="submit"
            >
              确定
            </Button>
          </ModalActions>
        </form>
      </Modal>
    </>
  );
}
