"use client";

import { useEffect, useRef, useState } from "react";

import { useFieldValidator } from "./use-field-validator";
import { cn } from "../../../helpers";
import { Input, type InputProps } from "../../input";
import { NumberInput } from "../../number-input";

import type { NumberInputProps } from "../../number-input";
import type { EditableCellProps, UpdateFieldDto } from "../types";

interface EditableCellInputProps extends EditableCellProps {
  editorProps?: Pick<InputProps, "className">;
  onlyNumber?: boolean;
}

export function EditableCellInput({
  columnId,
  rowIndex,
  value: initialValue = "",
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  onlyNumber = false,
  table,
}: EditableCellInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);
  const disableEdit = table?.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 检查数据是否发生变化
      if (value === initialValue) {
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
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  const { className, ...rest } = editorProps || {};

  const inputComponent = onlyNumber ? (
    <NumberInput
      {...rest}
      className={cn("", className)}
      onBlur={() => {
        validateAndUpdate(value);
      }}
      onChange={(val) => {
        setValue(Number(val));
      }}
      ref={inputRef}
      size="sm"
      value={Number(value) as NumberInputProps["value"]}
    />
  ) : (
    <Input
      {...rest}
      className={cn(
        "ui-border ui-p-2 ui-w-full focus:ui-border-transparent focus:ui-outline-0",
        className,
      )}
      onBlur={(e) => {
        validateAndUpdate(e.target.value);
      }}
      onChange={(e) => {
        setValue(e.target.value);
      }}
      ref={inputRef}
      size="sm"
      value={value as InputProps["value"]}
    />
  );

  return (
    <div className="ui-size-full ui-relative">
      {!disableEdit && isEditing ? (
        inputComponent
      ) : (
        <div
          className={`ui-w-full ui-px-2 ui-h-[34px] ui-flex ui-items-center ui-py-1 ${!disableEdit && "hover:ui-border hover:ui-cursor-pointer"} ui-truncate`}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
        >
          <span>{String(value)}</span>
        </div>
      )}
      {error ? (
        <div className="ui-text-sm ui-absolute ui-bottom-[-24px] ui-text-error ui-whitespace-nowrap">
          {error}
        </div>
      ) : null}
    </div>
  );
}
