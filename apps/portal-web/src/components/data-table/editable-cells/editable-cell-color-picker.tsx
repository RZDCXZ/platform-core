"use client";

import { ColorPicker, type ColorPickerProps } from "@repo/ui/color-picker";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import { cn } from "@/lib/utils";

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

  const disable = table.options.meta?.context.disableEdit;

  return (
    <div className="relative size-full">
      <ColorPicker
        {...rest}
        className={cn(
          "w-full border p-2 focus:border-transparent focus:outline-0",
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
        disabled={disable}
      />
      {error ? (
        <div className="text-error absolute bottom-[-24px] whitespace-nowrap text-sm">
          {error}
        </div>
      ) : null}
    </div>
  );
}
