"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { useEffect, useState } from "react";

import { useFieldValidator } from "./use-field-validator";
import { cn } from "../../../helpers";
import { Badge } from "../../badge";
import { Select, type SelectProps } from "../../select";

import type { EditableCellProps, UpdateFieldDto } from "../types";

interface EditableCellSelectProps extends EditableCellProps {
  editorProps?: Pick<
    SelectProps,
    | "className"
    | "options"
    | "isMulti"
    | "isClearable"
    | "menuPosition"
    | "placeholder"
    | "onlyNumbers"
    | "canCreate"
  >;
  renderType?: "tag" | "text";
  // 数据表中对应的字段名 （用于columnId和字段名不一致的情况，更新表格时要使用字段名更新数据）
  dataFieldName?: string;
  // 转换表格中对应的值
  valueTransformForTable?: (value: unknown) => unknown;
}

export function EditableCellSelect({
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
}: EditableCellSelectProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const disableEdit = table?.options.meta?.context.disableEdit;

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

  const { className, options, isMulti, menuPosition, ...rest } =
    editorProps || {};

  let displayContent: React.ReactNode = null;

  if (isMulti && value) {
    const valueArr = lodash.isArray(value) ? value : [value];
    const selectedOptionsFromList =
      options?.filter((opt) => valueArr.includes(opt.value)) || [];
    const createdOptions = valueArr
      .filter((val) => !options?.some((opt) => opt.value === val))
      .map((val) => ({
        value: val as string | number,
        label: val as string,
      }));
    // 合并选中的选项和新建的选项
    const allSelectedOptions = [...selectedOptionsFromList, ...createdOptions];

    displayContent =
      renderType === "tag" ? (
        <div className="ui-flex ui-flex-wrap ui-gap-1">
          {allSelectedOptions.map((opt) => (
            <Badge
              className="!text-base-content/80 ui-my-1"
              key={`role-${opt.value}`}
              size="md"
            >
              {opt.label}
            </Badge>
          ))}
        </div>
      ) : (
        allSelectedOptions.map((opt) => (
          <span
            className="ui-inline-block ui-w-[30px] ui-pt-1"
            key={`series-${opt.value}`}
          >
            {opt.label} ;
          </span>
        ))
      );
  } else {
    const label =
      options?.find((v) => v.value === value)?.label ?? (value as string);
    displayContent = <span>{label}</span>;
  }

  return (
    <div className="ui-size-full ui-relative">
      {!disableEdit && isEditing ? (
        <Select
          {...rest}
          className={cn(
            "ui-border-0 ui-p-2 ui-w-full ui-transition-all",
            className,
          )}
          isMulti={isMulti}
          menuPosition={menuPosition || "fixed"}
          onBlur={(e) => {
            e.preventDefault();
            validateAndUpdate(value);
          }}
          onChange={(v) => {
            setValue(v);
          }}
          options={options || []}
          value={value as SelectProps["value"]}
        />
      ) : (
        <div
          className={`ui-w-full ui-min-h-[35px] ui-px-2 ui-m-2 ${!disableEdit && "hover:ui-border hover:ui-cursor-pointer"} ui-rounded-[4px] ui-grid ui-grid-cols-3 ui-gap-2 ui-items-center`}
          onClick={() => {
            reset();
            setIsEditing(true);
          }}
        >
          {displayContent}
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
