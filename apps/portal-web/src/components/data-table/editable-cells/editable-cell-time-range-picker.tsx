"use client";

import { Clock9 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

interface TimeRange {
  start?: string;
  end?: string;
}

interface EditableCellTimeRangePickerProps extends EditableCellProps {
  editorProps?: {
    classNames?: string;
  };
}

export function EditableCellTimeRangePicker({
  columnId,
  rowIndex,
  value: initialValue,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  table,
}: EditableCellTimeRangePickerProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState<TimeRange>(
    (initialValue as TimeRange) || { start: "", end: "" },
  );
  const [displayError, setDisplayError] = useState<string | null>(null);
  const startInputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const disableEdit = table.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 检查数据是否发生变化
      const initialVal = (initialValue as TimeRange) || { start: "", end: "" };
      if (value.start === initialVal.start && value.end === initialVal.end) {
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
    setValue((initialValue as TimeRange) || { start: "", end: "" });
  }, [initialValue]);

  useEffect(() => {
    if (isEditing && startInputRef.current) {
      startInputRef.current.focus();
    }
  }, [isEditing]);

  useEffect(() => {
    const _error = error;
    if (_error) {
      setIsEditing(true);
    }
    setDisplayError(_error || null);
  }, [error]);

  const handleStartTimeChange = (newStart: string) => {
    const newValue = { ...value, start: newStart };
    setValue(newValue);
  };

  const handleEndTimeChange = (newEnd: string) => {
    const newValue = { ...value, end: newEnd };
    setValue(newValue);
  };

  const handleSubmit = () => {
    // 如果两个时间都为空，则传递 undefined 而不是空对象
    const submitValue = !value.start && !value.end ? undefined : value;
    validateAndUpdate(submitValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSubmit();
    }
  };

  // 处理失焦事件，只有当焦点完全离开组件时才提交
  const handleBlur = (e: React.FocusEvent) => {
    // 使用 relatedTarget 检查焦点转移的目标
    const container = containerRef.current;
    const focusTarget = e.relatedTarget as Element | null;

    // 检查焦点是否仍在组件内部
    if (container && (!focusTarget || !container.contains(focusTarget))) {
      handleSubmit();
    }
  };

  return (
    <div className="relative size-full">
      {!disableEdit && isEditing ? (
        <div
          ref={containerRef}
          className="flex h-9 w-full items-center justify-between rounded-lg border-[0.5px] px-3 py-1"
          onBlur={handleBlur}
        >
          <div className="flex">
            <Input
              ref={startInputRef}
              type="time"
              value={value.start || ""}
              onChange={(e) => handleStartTimeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className={cn(
                "ring-0! flex-1 appearance-none border-none bg-transparent p-0 text-center text-sm shadow-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none",
                editorProps?.classNames,
              )}
              placeholder="开始时间"
              // eslint-disable-next-line jsx-a11y/no-autofocus -- 自动聚焦
              autoFocus
            />
            <span className="text-muted-foreground mx-2 flex items-center text-sm">
              ～
            </span>
            <Input
              type="time"
              value={value.end || ""}
              onChange={(e) => handleEndTimeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className={cn(
                "ring-0! flex-1 appearance-none border-none bg-transparent p-0 text-center text-sm shadow-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none",
                editorProps?.classNames,
              )}
              placeholder="结束时间"
            />
          </div>
          <Clock9 className="text-muted-foreground h-4 w-4 flex-shrink-0" />
        </div>
      ) : (
        <div
          className={`flex h-9 w-full items-center justify-between rounded-lg border-[0.5px] border-transparent px-3 py-1 ${!disableEdit && "hover:border-border hover:cursor-pointer"}`}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
        >
          <div>
            <span className="flex-1 truncate text-sm">{value.start || ""}</span>
            {(value.start || value.end) && (
              <span className="text-muted-foreground mx-2 text-sm">～</span>
            )}
            <span className="flex-1 truncate text-sm">{value.end || ""}</span>
          </div>
          {!disableEdit && (value.start || value.end) && (
            <Clock9 className="text-muted-foreground h-4 w-4 flex-shrink-0" />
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
