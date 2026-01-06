"use client";

import { Eye, PenLine } from "lucide-react";
import { useEffect, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import { BaseDialog } from "@/components/dialog/base-dialog";
import { type TextareaProps } from "@/components/forms/textarea";
import { Button } from "@/components/ui/button";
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
  showViewButton?: boolean;
  hintText?: string;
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
  showViewButton = true,
  hintText,
  table,
}: EditableCellTextareaProps) {
  const [value, setValue] = useState<string>(initialValue as string);
  const [open, setOpen] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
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

  useEffect(() => {
    // 关闭模态框时重置状态
    if (!open) {
      reset();
      setIsLoading(false);
      setValue(initialValue as string);
    }
  }, [initialValue, open, reset]);

  const { className, ...rest } = editorProps || {};

  return (
    <>
      <div className="size-full">
        {editTrigger === "button" ? (
          <div className="flex items-center justify-start gap-1">
            {showViewButton && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" onClick={() => setViewOpen(true)}>
                    <Eye size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>查看</TooltipContent>
              </Tooltip>
            )}
            {!disableEdit && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    onClick={() => {
                      reset();
                      setValue(initialValue as string);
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
                    setValue(initialValue as string);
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

      <BaseDialog
        open={viewOpen}
        onOpenChange={setViewOpen}
        title={`查看${title}`}
        classNames={{
          content: "w-[800px]! max-w-[800px]!",
        }}
      >
        <div className={cn("whitespace-pre-line break-words", className)}>
          {showLinks ? <AutoLinkText text={value} /> : <span>{value}</span>}
        </div>
      </BaseDialog>

      <BaseDialog
        open={open}
        onOpenChange={setOpen}
        title={`编辑${title}`}
        classNames={{
          content: "w-[800px]! max-w-[800px]!",
        }}
        buttons={{
          showConfirm: true,
          showCancel: true,
          confirmText: "确定",
          cancelText: "取消",
          confirmLoading: isLoading,
          onConfirm: () => {
            setIsLoading(true);
            validateAndUpdate(value);
          },
        }}
      >
        <div className="flex flex-col gap-2">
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
          {hintText && (
            <div className="text-foreground/60 text-sm">
              {hintText}
            </div>
          )}
          {error ? (
            <div className="text-error absolute bottom-[-20px] whitespace-nowrap text-sm">
              {error}
            </div>
          ) : null}
        </div>
      </BaseDialog>
    </>
  );
}
