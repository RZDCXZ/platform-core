"use client";

import { useFieldValidator } from "./use-field-validator";
import { cn } from "../../../helpers";
import { ColorPicker } from "../../color-picker";

import type { ColorPickerProps } from "../../color-picker";
import type { EditableCellProps, TableType, UpdateFieldDto } from "../types";

interface EditableCellColorPickerProps extends EditableCellProps {
  editorProps?: Pick<ColorPickerProps, "className">;
  table: TableType;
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
  table,
}: EditableCellColorPickerProps) {
  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      // 如果值没有变化，则不更新
      if (props.value === initialValue) {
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
    },
    initialError,
  });

  const { className, ...rest } = editorProps || {};

  return (
    <div className="ui-size-full ui-relative">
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
