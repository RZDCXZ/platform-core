"use client";

import { X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useFieldValidator } from "./use-field-validator";
import { cn } from "../../../helpers";
import { Button } from "../../button";
import { Modal, ModalActions, ModalBody, ModalHeader } from "../../modal";
import { Textarea, type TextareaProps } from "../../textarea";

import type { EditableCellProps, UpdateFieldDto } from "../types";

interface EditableCellTextareaProps extends EditableCellProps {
  editorProps?: Pick<TextareaProps, "className">;
  editTrigger?: "text" | "button";
  title: string;
}

export function EditableCellTextarea({
  columnId,
  rowIndex,
  value: initialValue = "",
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  editTrigger = "button",
  title,
  table,
}: EditableCellTextareaProps) {
  const [value, setValue] = useState<string>(initialValue as string);
  const detailModelRef = useRef<HTMLDialogElement>(null);
  const editModalRef = useRef<HTMLDialogElement>(null);
  const disableEdit = table?.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 检查数据是否发生变化
      if (value === initialValue) {
        // 数据没有变化，直接关闭模态框，不触发更新
        editModalRef.current?.close();
        return;
      }

      table.options.meta?.updateData(rowIndex, columnId, props.value);
      updateField(
        valueTransForm
          ? {
              ...props,
              value: valueTransForm(props.value),
            }
          : props,
      );
      editModalRef.current?.close();
    },
    initialError,
  });

  useEffect(() => {
    setValue(initialValue as string);
  }, [initialValue]);

  const { className, ...rest } = editorProps || {};

  return (
    <>
      <div className="ui-size-full">
        {editTrigger === "button" ? (
          <div className="ui-flex ui-items-center ui-justify-start ui-gap-1">
            <Button
              onClick={() => detailModelRef.current?.showModal()}
              variant="link"
            >
              查看
            </Button>
            {!disableEdit && (
              <Button
                onClick={() => {
                  reset();
                  editModalRef.current?.showModal();
                }}
                variant="link"
              >
                编辑
              </Button>
            )}
          </div>
        ) : (
          <div
            className={`ui-flex ui-min-h-6 ui-w-full ui-max-w-[250px] ui-items-center ui-overflow-hidden ui-text-ellipsis ui-whitespace-pre-line ui-px-2 ui-py-1 ${!disableEdit && "hover:ui-cursor-pointer hover:ui-border"}`}
            onClick={
              !disableEdit
                ? () => {
                    reset();
                    editModalRef.current?.showModal();
                  }
                : undefined
            }
          >
            <span>{String(value)}</span>
          </div>
        )}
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
        <ModalHeader className="ui-sticky ui-font-bold">{title}</ModalHeader>
        <ModalBody className="ui-whitespace-pre-line">{value}</ModalBody>
      </Modal>
      <Modal
        backdrop
        className="!ui-w-[800px] !ui-max-w-[800px]"
        ref={editModalRef}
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
        <ModalHeader className="ui-font-bold">编辑{title}</ModalHeader>
        <ModalBody className="ui-relative">
          <Textarea
            {...rest}
            className={cn(
              "ui-border ui-p-2 ui-w-full focus:ui-outline-0",
              className,
            )}
            onChange={(e) => {
              setValue(e.target.value);
            }}
            rows={10}
            size="sm"
            value={value as TextareaProps["value"]}
          />
          {error ? (
            <div className="ui-text-sm ui-absolute ui-bottom-[-20px] ui-text-error ui-whitespace-nowrap">
              {error}
            </div>
          ) : null}
        </ModalBody>
        <ModalActions>
          <form method="dialog">
            <Button
              color="error"
              data-cy="delete-confirmation-cancel"
              onClick={() => {
                setValue(initialValue as string);
                reset();
              }}
              size="sm"
            >
              取消
            </Button>
          </form>
          <Button
            color="primary"
            data-cy="delete-confirmation"
            onClick={() => {
              validateAndUpdate(value);
            }}
            size="sm"
          >
            确定
          </Button>
        </ModalActions>
      </Modal>
    </>
  );
}
