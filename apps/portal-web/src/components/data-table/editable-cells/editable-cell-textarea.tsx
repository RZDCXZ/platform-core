"use client";

import { useEffect, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import { type TextareaProps } from "@/components/forms/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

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
  const [open, setOpen] = useState(false);
  const disableEdit = table.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 检查数据是否发生变化
      if (value === initialValue) {
        // 数据没有变化，直接关闭模态框，不触发更新
        setOpen(false);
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
      setOpen(false);
    },
    initialError,
  });

  useEffect(() => {
    setValue(initialValue as string);
  }, [initialValue]);

  const { className, ...rest } = editorProps || {};

  return (
    <>
      <div className="size-full">
        {editTrigger === "button" ? (
          <div className="flex items-center justify-start gap-1">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="link">查看</Button>
              </DialogTrigger>
              <DialogContent className="w-[800px]! max-w-[800px]!">
                <DialogHeader>
                  <DialogTitle>{title}</DialogTitle>
                  {value}
                </DialogHeader>
              </DialogContent>
            </Dialog>
            {!disableEdit && (
              <Button
                onClick={() => {
                  reset();
                  setOpen(true);
                }}
                variant="link"
              >
                编辑
              </Button>
            )}
          </div>
        ) : (
          <div
            className={`flex min-h-6 w-full max-w-[250px] items-center overflow-hidden text-ellipsis whitespace-pre-line px-2 py-1 ${!disableEdit && "hover:cursor-pointer hover:border"}`}
            onClick={
              !disableEdit
                ? () => {
                    reset();
                    setOpen(true);
                  }
                : undefined
            }
          >
            <span>{String(value)}</span>
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[800px]! max-w-[800px]!">
          <DialogHeader>
            <DialogTitle>编辑{title}</DialogTitle>
          </DialogHeader>
          <Textarea
            {...rest}
            className={cn("w-full border p-2 focus:outline-0", className)}
            onChange={(e) => {
              setValue(e.target.value);
            }}
            rows={10}
            value={value as TextareaProps["value"]}
          />
          {error ? (
            <div className="text-error absolute bottom-[-20px] whitespace-nowrap text-sm">
              {error}
            </div>
          ) : null}
          <DialogFooter>
            <DialogClose>
              <Button
                color="error"
                data-cy="delete-confirmation-cancel"
                size="sm"
              >
                取消
              </Button>
            </DialogClose>
            <Button
              color="primary"
              data-cy="delete-confirmation"
              size="sm"
              type="submit"
              onClick={() => {
                validateAndUpdate(value);
              }}
            >
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
