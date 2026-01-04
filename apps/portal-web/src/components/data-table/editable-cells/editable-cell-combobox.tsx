"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { isArray } from "lodash";
import { useEffect, useState, useRef } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ControlledCombobox,
  type ControlledComboboxProps,
} from "@/components/forms/combobox/controlled-combobox";
import { SmartTagList } from "@/components/smart-tag-list";
import { TextTruncate } from "@/components/text-truncate";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

// cva 样式变体定义
const editableCellComboboxVariants = cva(
  // 基础样式 - 设置固定的边框和圆角
  "w-full px-3 py-2 transition-all !border-[0.5px] !border-[rgba(30,35,40,0.2)] !rounded bg-card h-9",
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
    | "renderOption"
    | "renderValue"
    | "getLabelByValue"
  >;
  renderType?: "tag" | "text";
  // 数据表中对应的字段名（用于 columnId 和字段名不一致的情况）
  dataFieldName?: string;
  // 转换表格中对应的值
  valueTransformForTable?: (value: unknown) => unknown;
  fieldError?: string | null;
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
  disableEdit: disableEditProp,
  fieldError,
}: EditableCellComboboxProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [displayError, setDisplayError] = useState<string | null>(null);
  const [localFieldError, setLocalFieldError] = useState<string | null>(
    fieldError || null,
  );
  const disableEdit =
    disableEditProp || table.options.meta?.context.disableEdit;
  const containerRef = useRef<HTMLDivElement>(null);
  const [popoverOpened, setPopoverOpened] = useState(false);

  const { validateAndUpdate, error, reset } = useFieldValidator({
    schema,
    columnId,
    rowIndex,
    onValid: (props: UpdateFieldDto) => {
      const updateColumnId = dataFieldName || columnId;

      // 检查数据是否发生变化
      if (JSON.stringify(value) === JSON.stringify(initialValue)) {
        // 数据没有变化，直接关闭编辑状态，不触发更新
        if (!fieldError) {
          setIsEditing(false);
        }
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

  // 监听点击外部事件
  useEffect(() => {
    if (!isEditing) return;

    const handleClickOutside = (event: MouseEvent) => {
      // 检查是否点击在组件外部
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node) &&
        // 检查是否点击在 Popover 内容上（Radix UI 的 Popover 内容）
        !document
          .querySelector("[data-radix-popper-content-wrapper]")
          ?.contains(event.target as Node)
      ) {
        validateAndUpdate(value);
      }
    };

    // 只在 Popover 未打开时监听点击事件
    if (!popoverOpened) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isEditing, popoverOpened, value, validateAndUpdate]);

  const comboboxProps: ControlledComboboxProps = {
    classNames: "",
    options: [],
    multiple: false,
    allowClear: false,
    searchAble: false,
    placeholder: "",
    maxTagCount: undefined,
    renderOption: undefined,
    renderValue: undefined,
    ...editorProps,
  };

  let displayContent: React.ReactNode = null;

  if (comboboxProps.multiple && value) {
    const valueArr = isArray(value) ? value : [value];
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
    // 如果提供了getLabelByValue，使用它来获取标签显示的label
    const allSelectedOptions = [
      ...selectedOptionsFromList,
      ...createdOptions,
    ].map((opt) => ({
      ...opt,
      label: comboboxProps.getLabelByValue
        ? comboboxProps.getLabelByValue(String(opt.value))
        : opt.label,
    }));

    displayContent = (
      <SmartTagList
        tags={allSelectedOptions.map((opt) => ({
          value: opt.value,
          label: opt.label,
          color: opt.color,
        }))}
        renderType={renderType}
        className="absolute inset-0 flex h-9 items-center px-3"
      />
    );
  } else {
    const selectedOption = comboboxProps.options.find((v) => v.value === value);
    const label = selectedOption?.label ?? (value as string);
    displayContent =
      comboboxProps.renderValue && selectedOption ? (
        comboboxProps.renderValue(selectedOption.value)
      ) : (
        <TextTruncate
          className={cn(
            selectedOption?.color && `text-[${selectedOption.color}]`,
          )}
          text={label}
          lines={1}
        />
      );
  }

  return (
    <div className="relative size-full">
      {!disableEdit && isEditing ? (
        <div ref={containerRef}>
          <ControlledCombobox
            {...comboboxProps}
            validateCreateValue={editorProps?.validateCreateValue}
            classNames={cn(
              // 应用 cva 样式变体
              editableCellComboboxVariants({
                state: displayError ? "error" : "default",
              }),
              comboboxProps.classNames,
            )}
            onChange={(v) => {
              setValue(v);
              // 用户选择时清除后端错误，确保前端校验可以正常工作
              setLocalFieldError(null);
              // 在单选模式下立即验证，多选模式下等待手动关闭
              if (!comboboxProps.multiple) {
                validateAndUpdate(v);
              }
            }}
            onOpenChange={(open) => {
              setPopoverOpened(open);
              // 当下拉框关闭时，触发验证更新
              if (!open && popoverOpened) {
                validateAndUpdate(value);
              }
            }}
            value={value as ControlledComboboxProps["value"]}
          />
        </div>
      ) : (
        <div
          className={`relative h-9 w-full border border-transparent pl-3 pr-9 ${!disableEdit && "hover:border-border hover:cursor-pointer"} flex flex-wrap items-center gap-2 rounded-[4px]`}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
        >
          {displayContent}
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
