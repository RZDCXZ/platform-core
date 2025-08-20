"use client";

import { ChevronDown, X } from "lucide-react";
import { useMemo, useCallback } from "react";
import {
  type ClearIndicatorProps,
  components,
  type DropdownIndicatorProps,
  type GroupBase,
  type MultiValueProps,
  type OnChangeValue,
  type OptionsOrGroups,
  type Props as ReactSelectProps,
} from "react-select";
import CreatableSelect from "react-select/creatable";

import { Badge } from "@/components/ui/badge";

type ValueType = string | number;

type SelectElementOption<T> = {
  value: ValueType;
} & T;

export type SelectElementOptions<T> = OptionsOrGroups<
  SelectElementOption<T>,
  GroupBase<SelectElementOption<T>>
>;

export type SelectElementProps<
  T = unknown,
  IsMulti extends boolean = boolean,
> = Omit<
  ReactSelectProps<SelectElementOption<T>, IsMulti>,
  "options" | "onChange" | "value"
> & {
  options: SelectElementOptions<T>;
  onChange?: (value: ValueType | ValueType[]) => void;
  size?: "xs" | "sm" | "md" | "lg";
  value?: string | string[];
  allowClear?: boolean;
  onlyNumbers?: boolean;
  canCreate?: boolean;
  maxTagCount?: number;
  getLabelByValue?: (value: ValueType) => string;
  tagColor?: string;
};

export function SelectElement<T = unknown, IsMulti extends boolean = boolean>(
  bProps: SelectElementProps<T, IsMulti>,
) {
  const {
    options,
    onChange,
    value,
    allowClear,
    onlyNumbers = false,
    canCreate = false,
    maxTagCount,
    getLabelByValue,
    classNames,
    tagColor,
    ...props
  } = bProps;

  const handleChange = (
    newValue: OnChangeValue<SelectElementOption<T>, IsMulti>,
  ) => {
    if (onChange) {
      if (newValue === null) {
        onChange(props.isMulti ? [] : ""); // 清除内容
      } else if (newValue instanceof Array) {
        onChange(newValue.map((v) => v.value));
      } else {
        onChange(newValue.value);
      }
    }
  };

  const valueObject = useMemo(() => {
    const nOptions: SelectElementOption<T>[] = [];
    (Array.isArray(options) ? options : [options]).forEach((option) => {
      // 确保 option 是一个有效的对象
      if (option && typeof option === "object") {
        if ("options" in option) {
          // 添加类型断言以确保类型安全
          const groupOption = option as GroupBase<SelectElementOption<T>>;
          if (Array.isArray(groupOption.options)) {
            nOptions.push(...(groupOption.options as SelectElementOption<T>[]));
          }
        } else if ("value" in option) {
          // 添加类型断言以确保类型安全
          nOptions.push(option as SelectElementOption<T>);
        }
      }
    });
    const nValue =
      value != undefined
        ? value instanceof Array
          ? value
          : [value]
        : undefined;

    if (nValue == undefined) {
      return [];
    }

    const checkInArray = <T,>(value: T, array: T[]) => array.includes(value);

    // 查找匹配现有选项的值
    const matchedOptions = nOptions.filter((option) =>
      checkInArray(option.value, nValue),
    );

    // 处理不在预定义选项中的自定义值（CreatableSelect 场景）
    const customOptions: SelectElementOption<T>[] = [];
    nValue.forEach((val) => {
      // 检查该值是否已经在匹配的选项中或者是空字符串
      const exists =
        matchedOptions.some((option) => option.value === val) || val === "";
      if (!exists) {
        // 创建一个新的选项对象，使用类型断言确保类型兼容
        const customOption = {
          value: val,
          label: getLabelByValue ? getLabelByValue(val) : String(val),
        } as unknown as SelectElementOption<T>;
        customOptions.push(customOption);
      }
    });

    // 合并匹配的选项和自定义选项
    return [...matchedOptions, ...customOptions];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
  }, [value, getLabelByValue]);

  const MultiValueComponent = useCallback(
    (multiValueProps: MultiValueProps<SelectElementOption<T>, IsMulti>) => (
      <MultiValue
        {...multiValueProps}
        maxTagCount={maxTagCount}
        totalCount={valueObject.length}
        tagColor={tagColor}
      />
    ),
    [maxTagCount, valueObject.length, tagColor],
  );

  return (
    <CreatableSelect<SelectElementOption<T>, IsMulti>
      {...props}
      className={`react-select react-select__size-${props.size || "sm"} ${props.className}`}
      classNamePrefix="react-select"
      closeMenuOnSelect={!props.isMulti}
      formatCreateLabel={(inputValue) => `创建 "${inputValue}"`}
      hideSelectedOptions={false}
      isClearable={allowClear ? valueObject.length > 0 : false}
      isValidNewOption={(inputValue) => {
        if (!inputValue) return false;
        if (!canCreate) return false; // 如果不允许创建，则直接返回 false
        if (onlyNumbers) {
          // 验证输入是否为数字
          return /^-?\d+(?:\.\d+)?$/.test(inputValue);
        }
        return true;
      }}
      noOptionsMessage={() => "无匹配项"}
      onChange={handleChange}
      options={options}
      value={valueObject}
      components={{
        DropdownIndicator,
        ClearIndicator,
        MultiValue: MultiValueComponent,
      }}
      classNames={{
        control: () => "border-border! border-[0.5px]! bg-transparent! ring-0!",
        singleValue: () => "text-foreground!",
        placeholder: () => "text-placeholder!",
        multiValue: () => "text-foreground!",
        valueContainer: () => "gap-1",
        menu: () => "bg-card! border-border! border-[0.5px]",
        option: () => "hover:bg-sidebar-primary! hover:text-foreground!",
        menuList: () => "text-sm! py-0! overflow-hidden",
        ...classNames,
      }}
    />
  );
}

function DropdownIndicator<T, IsMulti extends boolean = boolean>(
  props: DropdownIndicatorProps<SelectElementOption<T>, IsMulti>,
) {
  return (
    <components.DropdownIndicator {...props}>
      <ChevronDown size={16} />
    </components.DropdownIndicator>
  );
}

function ClearIndicator<T, IsMulti extends boolean = boolean>(
  props: ClearIndicatorProps<SelectElementOption<T>, IsMulti>,
) {
  const {
    innerProps: { ref, ...rest },
  } = props;
  return (
    <div
      {...rest}
      ref={ref}
      className="bg-muted text-muted-foreground flex size-[18px] items-center justify-center rounded-full"
    >
      <X className="size-4" />
    </div>
  );
}

function MultiValue<T, IsMulti extends boolean = boolean>(
  props: MultiValueProps<SelectElementOption<T>, IsMulti> & {
    maxTagCount?: number;
    totalCount: number;
    tagColor?: string;
  },
) {
  const { maxTagCount, totalCount, index = 0, tagColor } = props;

  // 如果当前索引等于 maxTagCount，显示 +N 标签
  if (maxTagCount !== undefined && index === maxTagCount) {
    const remainingCount = totalCount - maxTagCount;
    return (
      <Badge variant="secondary" className="text-muted-foreground shrink-0">
        +{remainingCount}
      </Badge>
    );
  }

  // 超出 maxTagCount 的项目不显示
  if (maxTagCount !== undefined && index > maxTagCount) {
    return null;
  }

  // 正常标签显示 - 使用与 SmartTagList 一致的 Badge 样式
  return (
    <Badge
      variant="secondary"
      className="shrink-0 gap-1"
      style={{
        color: tagColor,
        backgroundColor: tagColor ? `${tagColor}1A` : undefined,
      }}
    >
      <span>{props.children}</span>
      <button
        type="button"
        onClick={(e) =>
          props.removeProps.onClick?.(
            e as unknown as React.MouseEvent<HTMLDivElement>,
          )
        }
        onMouseDown={(e) =>
          props.removeProps.onMouseDown?.(
            e as unknown as React.MouseEvent<HTMLDivElement>,
          )
        }
        onTouchEnd={(e) =>
          props.removeProps.onTouchEnd?.(
            e as unknown as React.TouchEvent<HTMLDivElement>,
          )
        }
        className="hover:text-foreground/80 ml-1 transition-colors"
      >
        <X className="size-3" />
      </button>
    </Badge>
  );
}
