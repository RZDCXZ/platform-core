"use client";

import { useEffect, useRef, useState } from "react";

import { cn } from "../../../helpers";
import { Input, type InputProps } from "../../input";
import type { NumberInputProps } from "../../number-input";
import { NumberInput } from "../../number-input";
import type { EditableCellProps, UpdateFieldDto } from "../types";

import { useFieldValidator } from "./use-field-validator";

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
}: EditableCellInputProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const inputRef = useRef<HTMLInputElement>(null);

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      updateField(
        valueTransForm
          ? { ...props, value: valueTransForm(props.value) }
          : props,
      );
      setIsEditing(false);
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
    <div className="ui-w-full ui-h-full ui-relative">
      {isEditing ? (
        inputComponent
      ) : (
        <div
        className="ui-w-full ui-px-2 ui-h-[34px] ui-flex ui-items-center ui-py-1 hover:ui-border hover:ui-cursor-pointer ui-whitespace-nowrap ui-overflow-hidden ui-text-ellipsis"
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
