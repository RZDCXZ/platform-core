"use client";

import { lodash } from "@repo/ts-utils/lodash";
import { useEffect, useState } from "react";

import type {
  EditableCellProps,
  UpdateFieldDto,
} from "@/components/data-table/types";
import {
  ControlledSelect,
  type ControlledSelectProps,
} from "@/components/forms/select";
import { type SelectOption } from "@/components/forms/select/controlled-select";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import { useFieldValidator } from "./use-field-validator";

interface EditableCellSelectProps extends EditableCellProps {
  editorProps?: Pick<
    ControlledSelectProps,
    | "className"
    | "options"
    | "isMulti"
    | "isClearable"
    | "menuPosition"
    | "placeholder"
    | "onlyNumbers"
    | "canCreate"
    | "isSearchable"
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

  const {
    className,
    options,
    isMulti,
    menuPosition,
    isSearchable = false,
    ...rest
  } = editorProps || {};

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
        color: val as string,
      }));
    // 合并选中的选项和新建的选项
    const allSelectedOptions = [...selectedOptionsFromList, ...createdOptions];

    displayContent =
      renderType === "tag" ? (
        <div className="flex flex-wrap gap-1">
          {allSelectedOptions.map((opt) => (
            <Badge
              style={{ color: opt.color, backgroundColor: `${opt.color}1A` }}
              key={`role-${opt.value}`}
            >
              {opt.label}
            </Badge>
          ))}
        </div>
      ) : (
        allSelectedOptions.map((opt) => (
          <span className="inline-flex w-fit" key={`series-${opt.value}`}>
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
    <div className="relative size-full">
      {!disableEdit && isEditing ? (
        <ControlledSelect
          {...rest}
          className={cn("w-full border-0 p-2 transition-all", className)}
          isMulti={isMulti}
          isSearchable={isSearchable}
          menuPosition={menuPosition || "fixed"}
          onBlur={(e) => {
            e.preventDefault();
            validateAndUpdate(value);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              validateAndUpdate(value);
            }
          }}
          onChange={(v) => {
            setValue(v);
          }}
          options={options || []}
          value={value as ControlledSelectProps["value"]}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- need to focus on the select when editing
          autoFocus
          styles={{
            multiValue: (base, state) => {
              const data = state.data as SelectOption;
              const color = data.color || "";
              return {
                ...base,
                color: color,
                backgroundColor: `${color}70`,
              };
            },
          }}
        />
      ) : (
        <div
          className={`m-2 min-h-[35px] w-full px-2 ${!disableEdit && "hover:cursor-pointer hover:border"} flex flex-wrap items-center gap-2 rounded-[4px]`}
          onClick={() => {
            reset();
            setIsEditing(true);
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
