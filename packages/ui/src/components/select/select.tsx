"use client";

import { forwardRef } from "react";

import SelectElement from "../plugins/select-element";

import type { SelectElementProps } from "../plugins/select-element";
import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";
import type { ForwardedRef, ReactElement } from "react";

export interface SelectOption {
  value: string | number;
  label: string;
  isDisabled?: boolean;
}

export type SelectProps = Omit<
  SelectElementProps,
  "options" | "size" | "color"
> &
  IComponentBaseProps & {
    options: SelectOption[];
    size?: ComponentSize;
    color?: ComponentColor;
    bordered?: boolean;
    borderOffset?: boolean;
    className?: string;
  };

function SelectInner(
  props: SelectProps,
  ref: ForwardedRef<HTMLSelectElement>,
): ReactElement {
  const {
    options,
    showClear,
    value,
    onChange,
    onlyNumbers,
    canCreate,
    className,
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
      ref={ref}
      showClear={showClear}
      value={value}
    />
  );
}

const Select = forwardRef(SelectInner);
export default Select;
