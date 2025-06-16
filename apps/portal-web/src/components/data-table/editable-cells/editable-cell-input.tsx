"use client";

import { useEffect, useRef, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ControlledInput,
  type ControlledInputProps,
} from "@/components/forms/input";
import {
  NumberInput,
  type NumberInputProps,
} from "@/components/forms/number-input";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

interface EditableCellInputProps extends EditableCellProps {
  editorProps?: Pick<ControlledInputProps, "classNames">;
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
  const disableEdit = table.options.meta?.context.disableEdit;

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

  const { classNames, ...rest } = editorProps || {};

  const inputComponent = onlyNumber ? (
    <NumberInput
      {...rest}
      classNames={{
        wrapper: cn("w-full", classNames?.wrapper),
        input: cn("", classNames?.input),
      }}
      onBlur={() => {
        validateAndUpdate(value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          validateAndUpdate(value);
        }
      }}
      onChange={(val) => {
        setValue(Number(val));
      }}
      ref={inputRef}
      value={Number(value) as NumberInputProps["value"]}
      // eslint-disable-next-line jsx-a11y/no-autofocus -- 自动聚焦
      autoFocus
    />
  ) : (
    <ControlledInput
      {...rest}
      classNames={{
        wrapper: cn("w-full", classNames?.wrapper),
        input: cn("", classNames?.input),
      }}
      onBlur={(e) => {
        validateAndUpdate(e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          validateAndUpdate((e.target as HTMLInputElement).value);
        }
      }}
      onChange={(e) => {
        setValue(e.target.value);
      }}
      value={value as ControlledInputProps["value"]}
      // eslint-disable-next-line jsx-a11y/no-autofocus -- 自动聚焦
      autoFocus
    />
  );

  return (
    <div className="relative size-full">
      {!disableEdit && isEditing ? (
        inputComponent
      ) : (
        <div
          className={`flex h-[34px] w-full items-center px-2 py-1 ${!disableEdit && "hover:cursor-pointer hover:border"} truncate`}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
        >
          <span className="truncate">{String(value)}</span>
        </div>
      )}
      {error ? (
        <div className="text-error absolute bottom-[-24px] whitespace-nowrap text-sm">
          {error}
        </div>
      ) : null}
    </div>
  );
}
