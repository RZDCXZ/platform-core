"use client";

import { cn } from "../../../helpers";
import type { ColorPickerProps } from "../../color-picker";
import { ColorPicker } from "../../color-picker";
import type { EditableCellProps, UpdateFieldDto } from "../types";

import { useFieldValidator } from "./use-field-validator";

interface EditableCellColorPickerProps extends EditableCellProps {
  editorProps?: Pick<ColorPickerProps, "className">;
}

export function EditableCellColorPicker({
  columnId,
  rowIndex,
  value: initialValue,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
}: EditableCellColorPickerProps) {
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
    },
    initialError,
  });

  const { className, ...rest } = editorProps || {};

  return (
    <div className="ui-w-full ui-h-full ui-relative">
      <ColorPicker
        {...rest}
        className={cn(
          "ui-border ui-p-2 ui-w-full focus:ui-border-transparent focus:ui-outline-0",
          className,
        )}
        defaultValue={initialValue as ColorPickerProps["defaultValue"]}
        onChangeComplete={(v) => {
          validateAndUpdate(v);
        }}
        onFocus={() => {
          reset();
        }}
        showText
        size="sm"
      />
      {error ? (
       <div className="ui-text-sm ui-absolute ui-bottom-[-24px] ui-text-error ui-whitespace-nowrap">
          {error}
        </div>
      ) : null}
    </div>
  );
}
