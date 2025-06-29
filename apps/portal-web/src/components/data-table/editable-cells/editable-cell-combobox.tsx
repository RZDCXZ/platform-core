"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { cva, type VariantProps } from "class-variance-authority";
import { useEffect, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ControlledCombobox,
  type ControlledComboboxProps,
} from "@/components/forms/combobox/controlled-combobox";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

// cva 样式变体定义
const editableCellComboboxVariants = cva(
  // 基础样式 - 设置固定的边框和圆角
  "w-full px-3 py-2 transition-all !border-[0.5px] !border-[rgba(30,35,40,0.2)] !rounded bg-card",
  {
    variants: {
      state: {
        default: "",
        error: "!border-destructive",
      },
    },
    defaultVariants: {
      state: "default",
    },
  },
);

interface EditableCellComboboxProps
  extends EditableCellProps,
    VariantProps<typeof editableCellComboboxVariants> {
  editorProps?: Pick<
    ControlledComboboxProps,
    | "classNames"
    | "options"
    | "multiple"
    | "allowClear"
    | "placeholder"
    | "createAble"
    | "searchAble"
    | "onCreateOption"
    | "maxTagCount"
    | "validateCreateValue"
  >;
  renderType?: "tag" | "text";
  // 数据表中对应的字段名（用于 columnId 和字段名不一致的情况）
  dataFieldName?: string;
  // 转换表格中对应的值
  valueTransformForTable?: (value: unknown) => unknown;
}

export function EditableCellCombobox({
  columnId,
  rowIndex,
  value: initialValue,
  schema,
  updateField,
  valueTransForm,
  editorProps,
  error: initialError,
  renderType = "tag",
  table,
  dataFieldName,
  valueTransformForTable,
  // cva 变体 props
  state: _state = "default",
}: EditableCellComboboxProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const disableEdit = table.options.meta?.context.disableEdit;

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      const updateColumnId = dataFieldName || columnId;

      // 检查数据是否发生变化
      if (JSON.stringify(value) === JSON.stringify(initialValue)) {
        // 数据没有变化，直接关闭编辑状态，不触发更新
        setIsEditing(false);
        return;
      }

      const transformedValue = valueTransformForTable
        ? valueTransformForTable(value)
        : value;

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

  const comboboxProps: ControlledComboboxProps = {
    classNames: "",
    options: [],
    multiple: false,
    allowClear: false,
    searchAble: false,
    placeholder: "",
    maxTagCount: undefined,
    ...editorProps,
  };

  let displayContent: React.ReactNode = null;

  if (comboboxProps.multiple && value) {
    const valueArr = lodash.isArray(value) ? value : [value];
    const selectedOptionsFromList = comboboxProps.options.filter((opt) =>
      valueArr.includes(opt.value),
    );
    const createdOptions = valueArr
      .filter((val) => !comboboxProps.options.some((opt) => opt.value === val))
      .map((val) => ({
        value: val as string | number,
        label: val as string,
        color: val as string,
      }));
    // 合并选中的选项和新建的选项
    const allSelectedOptions = [...selectedOptionsFromList, ...createdOptions];

    displayContent =
      renderType === "tag" ? (
        <div className="flex flex-wrap gap-1">
          {allSelectedOptions.map((opt) => (
            <Badge
              style={{
                color: opt.color,
                backgroundColor: opt.color ? `${opt.color}1A` : undefined,
              }}
              key={`tag-${opt.value}`}
            >
              {opt.label}
            </Badge>
          ))}
        </div>
      ) : (
        allSelectedOptions.map((opt) => (
          <span className="inline-flex w-fit" key={`text-${opt.value}`}>
            {opt.label};
          </span>
        ))
      );
  } else {
    const selectedOption = comboboxProps.options.find((v) => v.value === value);
    const label = selectedOption?.label ?? (value as string);
    displayContent = (
      <span style={{ color: selectedOption?.color || undefined }}>{label}</span>
    );
  }

  return (
    <div className="relative size-full">
      {!disableEdit && isEditing ? (
        <ControlledCombobox
          {...comboboxProps}
          validateCreateValue={editorProps?.validateCreateValue}
          classNames={cn(
            // 应用 cva 样式变体
            editableCellComboboxVariants({
              state: error ? "error" : "default",
            }),
            comboboxProps.classNames,
          )}
          onChange={(v) => {
            setValue(v);
            // 在多选模式下立即验证，单选模式下等待手动关闭
            if (!comboboxProps.multiple) {
              validateAndUpdate(v);
            }
          }}
          onOpenChange={(open) => {
            // 当下拉框关闭时，触发验证更新
            if (!open) {
              validateAndUpdate(value);
            }
          }}
          value={value as ControlledComboboxProps["value"]}
        />
      ) : (
        <div
          className={`m-2 min-h-[35px] w-full px-2 ${!disableEdit && "hover:cursor-pointer hover:border"} flex flex-wrap items-center gap-2 rounded-[4px]`}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
          onBlur={() => {
            if (isEditing) {
              validateAndUpdate(value);
            }
          }}
          onKeyDown={(e: React.KeyboardEvent) => {
            if (e.key === "Enter" && isEditing) {
              e.preventDefault();
              validateAndUpdate(value);
            }
            if (e.key === "Escape" && isEditing) {
              setIsEditing(false);
              setValue(initialValue);
            }
          }}
        >
          {displayContent}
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
