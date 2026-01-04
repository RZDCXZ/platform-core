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
import { TextTruncate } from "@/components/text-truncate";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

interface EditableCellInputProps extends EditableCellProps {
  editorProps?: Pick<ControlledInputProps, "classNames">;
  onlyNumber?: boolean;
  fieldError?: string | null;
  className?: string;
  maxWidth?: number;
  displaySuffix?: React.ReactNode;
  // 数据表中对应的字段名（用于 columnId 和字段名不一致的情况）
  dataFieldName?: string;
  // 将值转换为表格数据的函数（用于嵌套对象更新）
  valueTransformForTable?: (value: unknown) => unknown;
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
  fieldError,
  className,
  disableEdit: disableEditProp,
  maxWidth = 480,
  displaySuffix,
  dataFieldName,
  valueTransformForTable,
}: EditableCellInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [displayError, setDisplayError] = useState<string | null>(null);
  const [localFieldError, setLocalFieldError] = useState<string | null>(
    fieldError || null,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const disableEdit =
    disableEditProp || table.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 检查数据是否发生变化
      if (value === initialValue) {
        // 数据没有变化，直接关闭编辑状态，不触发更新
        if (!fieldError) {
          setIsEditing(false);
        }
        return;
      }

      // 使用 dataFieldName 或 columnId 作为更新字段名
      const updateColumnId = dataFieldName || columnId;

      // 转换值用于表格更新
      const transformedValue = valueTransformForTable
        ? valueTransformForTable(value)
        : value;

      // 数据发生变化，更新表格数据
      table.options.meta?.updateData(
        rowIndex,
        updateColumnId,
        transformedValue,
      );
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

  // 同步外部 fieldError 到本地状态
  useEffect(() => {
    setLocalFieldError(fieldError || null);
  }, [fieldError]);

  useEffect(() => {
    const _error = localFieldError || error;
    if (_error) {
      setIsEditing(true);
    }
    setDisplayError(_error || null);
  }, [localFieldError, error]);

  const { classNames, ...rest } = editorProps || {};

  const inputComponent = onlyNumber ? (
    <div style={{ maxWidth: `${maxWidth}px` }}>
      <NumberInput
        {...rest}
        classNames={{
          wrapper: cn("w-full", classNames?.wrapper),
          input: cn("", classNames?.input),
        }}
        onBlur={() => {
          validateAndUpdate(Number(value));
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            validateAndUpdate(Number(value));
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
    </div>
  ) : (
    <div style={{ maxWidth: `${maxWidth}px` }}>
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
          // 用户输入时清除后端错误，确保前端校验可以正常工作
          setLocalFieldError(null);
        }}
        value={value as ControlledInputProps["value"]}
        // eslint-disable-next-line jsx-a11y/no-autofocus -- 自动聚焦
        autoFocus
      />
    </div>
  );

  return (
    <div className={cn("relative size-full", isEditing && "z-10")}>
      {!disableEdit && isEditing ? (
        inputComponent
      ) : (
        <div
          className={cn(
            "flex h-9 w-full items-center truncate rounded-lg border-[0.5px] border-transparent py-1",
            onlyNumber ? "pl-3 pr-[29px]" : "px-3",
            !disableEdit && "hover:border-border hover:cursor-pointer",
            className,
          )}
          style={{ maxWidth: `${maxWidth}px` }}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <TextTruncate text={String(value)} lines={1} />
            {displaySuffix && <span className="shrink-0">{displaySuffix}</span>}
          </div>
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
