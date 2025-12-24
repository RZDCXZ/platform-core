"use client";

import { Check, Eye, Loader2, PenLine, X } from "lucide-react";
import { useEffect, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import { type TextareaProps } from "@/components/forms/textarea";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import { AutoLinkText } from "./auto-link-text.tsx";
import { useFieldValidator } from "./use-field-validator";

interface EditableCellTextareaProps extends EditableCellProps {
  editorProps?: Pick<TextareaProps, "className">;
  editTrigger?: "text" | "button";
  title: string;
  showLinks?: boolean;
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
  showLinks = true,
  table,
}: EditableCellTextareaProps) {
  const [value, setValue] = useState<string>(initialValue as string);
  const [open, setOpen] = useState(false);
  const disableEdit = table.options.meta?.context.disableEdit;
  const [isLoading, setIsLoading] = useState<boolean>(false);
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
      setIsLoading(false);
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
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button variant="ghost">
                      <Eye size={16} />
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent>查看</TooltipContent>
              </Tooltip>
              <DialogContent className="w-[800px]! max-w-[800px]!">
                <DialogHeader>
                  <DialogTitle className="pb-4 text-sm font-medium leading-5">查看{title}</DialogTitle>
                </DialogHeader>
                <DialogBody className="p-0">
                  <div className={cn("whitespace-pre-line break-words", className)}>
                    {showLinks ? (
                      <AutoLinkText text={value} />
                    ) : (
                      <span>{value}</span>
                    )}
                  </div>
                </DialogBody>
              </DialogContent>
            </Dialog>
            {!disableEdit && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => {
                      reset();
                      setOpen(true);
                      setIsLoading(false);
                    }}
                    variant="ghost"
                  >
                    <PenLine size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>编辑</TooltipContent>
              </Tooltip>
            )}
          </div>
        ) : (
          <div
            className={`flex min-h-6 w-full max-w-[250px] items-center overflow-hidden text-ellipsis whitespace-pre-line px-3 py-1 ${!disableEdit && "hover:cursor-pointer hover:border"}`}
            onClick={
              !disableEdit
                ? () => {
                  reset();
                  setOpen(true);
                }
                : undefined
            }
          >
            {showLinks ? (
              <AutoLinkText text={String(value)} />
            ) : (
              <span>{String(value)}</span>
            )}
          </div>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="w-[800px]! max-w-[800px]!">
          <DialogHeader>
            <DialogTitle className="pb-4 text-sm font-medium leading-5">
              编辑{title}
            </DialogTitle>
          </DialogHeader>
          <Textarea
            {...rest}
            className={cn(
              "focus:outline-0! ring-0! w-full border p-2",
              className,
            )}
            onChange={(e) => {
              setValue(e.target.value);
            }}
            onBlur={(e) => {
              // 失去焦点时自动去除前后空格，但保留换行符
              const trimmedValue = e.target.value
                .replace(/^[ \t]+/, "")
                .replace(/[ \t]+$/, "");
              setValue(trimmedValue);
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
            <Button
              color="primary"
              data-cy="delete-confirmation"
              size="sm"
              type="submit"
              onClick={() => {
                setIsLoading(true);
                validateAndUpdate(value);
              }}
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Check size={16} />
              )}
              确定
            </Button>
            <DialogClose asChild>
              <Button
                color="error"
                data-cy="delete-confirmation-cancel"
                size="sm"
                variant="outline"
              >
                <X size={16} />
                取消
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
