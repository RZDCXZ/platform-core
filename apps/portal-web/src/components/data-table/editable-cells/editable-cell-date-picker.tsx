"use client";

import { format } from "date-fns";
import { Calendar } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ControlledDatePicker,
  type ControlledDatePickerProps,
} from "@/components/forms/date-picker";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

interface EditableCellDatePickerProps extends EditableCellProps {
  editorProps?: Pick<
    ControlledDatePickerProps,
    | "classNames"
    | "placeholder"
    | "allowClear"
    | "displayFormatter"
    | "minDate"
    | "maxDate"
    | "showTime"
    | "showTimeColumns"
    | "showIcon"
  >;
}

export function EditableCellDatePicker({
  columnId,
  rowIndex,
  value: initialValue,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  table,
  disableEdit: disableEditProp,
}: EditableCellDatePickerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState<Date | null>(
    initialValue ? new Date(initialValue as string | Date) : null,
  );
  const [displayError, setDisplayError] = useState<string | null>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const disableEdit =
    disableEditProp || table.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 检查数据是否发生变化
      const initialDate = initialValue
        ? new Date(initialValue as string | Date).getTime()
        : null;
      const currentDate = value ? value.getTime() : null;

      if (initialDate === currentDate) {
        // 数据没有变化，直接关闭编辑状态，不触发更新
        setIsEditing(false);
        return;
      }

      // 数据发生变化，更新表格数据
      table.options.meta?.updateData(rowIndex, columnId, value);
      setIsEditing(false);
      updateField(
        valueTransForm
          ? {
              ...props,
              value: valueTransForm(props.value),
            }
          : props,
      );
    },
    initialError,
  });

  useEffect(() => {
    setValue(initialValue ? new Date(initialValue as string | Date) : null);
  }, [initialValue]);

  useEffect(() => {
    const _error = error;
    if (_error) {
      setIsEditing(true);
    }
    setDisplayError(_error || null);
  }, [error]);

  // 监听点击外部事件
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (event: MouseEvent) => {
      // 检查是否点击在组件外部
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        // 检查是否点击在 Popover 内容上
        !document
          .querySelector("[data-radix-popper-content-wrapper]")
          ?.contains(event.target as Node)
      ) {
        validateAndUpdate(value);
      }
    };

    // 只在 Popover 未打开时监听点击事件
    if (!popoverOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isEditing, popoverOpen, value, validateAndUpdate]);

  const handleDateChange = (date: Date | null) => {
    setValue(date);
    // 如果没有时间选择器，选择日期后立即验证更新
    if (!editorProps?.showTime) {
      validateAndUpdate(date);
    }
  };

  const handlePopoverOpenChange = (open: boolean) => {
    setPopoverOpen(open);
  };

  const handleConfirm = (date: Date | null) => {
    // 点击确认按钮时，直接触发验证更新
    validateAndUpdate(date);
  };

  // 格式化显示值
  const formatDisplayValue = (date: Date | null) => {
    if (!date) return "";
    if (editorProps?.displayFormatter) {
      return editorProps.displayFormatter(date);
    }
    const dateFormat = editorProps?.showTime
      ? "yyyy-MM-dd HH:mm:ss"
      : "yyyy-MM-dd";
    return format(date, dateFormat);
  };

  return (
    <div className="relative size-full">
      {!disableEdit && isEditing ? (
        <div ref={containerRef}>
          <ControlledDatePicker
            {...editorProps}
            value={value}
            onChange={handleDateChange}
            onPopoverOpenChange={handlePopoverOpenChange}
            onConfirm={handleConfirm}
            classNames={{
              ...editorProps?.classNames,
              wrapper: cn(
                "w-full bg-card",
                error && "border-destructive",
                editorProps?.classNames?.wrapper,
              ),
            }}
            aria-invalid={!!error}
          />
        </div>
      ) : (
        <div
          className={cn(
            "flex h-9 w-full items-center justify-between truncate rounded-lg border-[0.5px] border-transparent px-3 py-1",
            !disableEdit && "hover:border-border hover:cursor-pointer",
          )}
          onClick={() => {
            if (!disableEdit) {
              reset();
              setIsEditing(true);
            }
          }}
        >
          <span className="truncate text-sm">
            {formatDisplayValue(value) || "--"}
          </span>
          {!disableEdit && (editorProps?.showIcon ?? true) && value && (
            <Calendar className="size-4 opacity-60" />
          )}
        </div>
      )}
      {displayError ? (
        <div className="text-error absolute bottom-[-24px] whitespace-nowrap text-sm">
          {displayError}
        </div>
      ) : null}
    </div>
  );
}
