"use client";

import { SelectElement } from "./select-element";

import type { SelectElementProps } from "./select-element";

export interface SelectOption {
  value: string | number;
  label: string;
  isDisabled?: boolean;
  color?: string;
}

export type ControlledSelectProps = Omit<
  SelectElementProps,
  "options" | "size" | "color"
> & {
  options: SelectOption[];
  className?: string;
  tagColor?: string;
};

export function ControlledSelect(props: ControlledSelectProps) {
  const {
    options,
    allowClear,
    value,
    onChange,
    onlyNumbers,
    canCreate,
    className,
    tagColor,
    ...rest
  } = props;

  return (
    <SelectElement
      {...rest}
      canCreate={canCreate}
      className={className}
      onChange={onChange}
      onlyNumbers={onlyNumbers}
      options={options}
      allowClear={allowClear}
      value={value}
      tagColor={tagColor}
    />
  );
}
