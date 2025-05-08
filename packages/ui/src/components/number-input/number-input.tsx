import { forwardRef, useRef, useState } from "react";

import { cn } from "../../helpers";
import { Button } from "../button";
import { ChevronUpIcon, ChevronDownIcon } from "../icons";
import { Input } from "../input";

import type { ComponentColor, ComponentSize } from "../types";
import type { InputHTMLAttributes } from "react";

export type NumberInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "onChange"
> & {
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  defaultValue?: number;
  value?: number;
  onChange?: (value: number) => void;
  hideControls?: boolean;
  size?: ComponentSize;
  color?: ComponentColor;
  bordered?: boolean;
  borderOffset?: boolean;
  className?: string;
  dataTheme?: string;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
};

// 格式化数字，处理精度
const formatNumber = (value: number, precision = 0): number =>
  Number(value.toFixed(precision));

// 根据尺寸获取图标大小
const getIconSize = (size?: ComponentSize) => {
  switch (size) {
    case "lg":
      return 18;
    case "md":
      return 16;
    case "sm":
      return 14;
    case "xs":
      return 12;
    default:
      return 16;
  }
};

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      min = Number.MIN_SAFE_INTEGER,
      max = Number.MAX_SAFE_INTEGER,
      step = 1,
      precision = 0,
      defaultValue,
      value,
      onChange,
      className,
      hideControls = false,
      size,
      bordered = true,
      borderOffset,
      dataTheme,
      disabled = false,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = useState<number | null>(
      value !== undefined ? value : (defaultValue ?? null),
    );
    const containerRef = useRef<HTMLDivElement>(null);
    const iconSize = getIconSize(size);

    const handleChange = (val: string) => {
      if (val === "") {
        setInternalValue(null);
        return;
      }

      const numberVal = Number(val);
      if (isNaN(numberVal)) {
        return;
      }

      setInternalValue(numberVal);
      const clampedValue = Math.min(Math.max(numberVal, min), max);
      const formattedValue = formatNumber(clampedValue, precision);

      if (formattedValue !== numberVal) {
        setTimeout(() => {
          setInternalValue(formattedValue);
        }, 0);
      }
      onChange?.(formattedValue);
    };

    const increment = () => {
      const currentValue = internalValue ?? 0;
      const newValue = formatNumber(
        Math.min(currentValue + step, max),
        precision,
      );
      setInternalValue(newValue);
      onChange?.(newValue);
    };

    const decrement = () => {
      const currentValue = internalValue ?? 0;
      const newValue = formatNumber(
        Math.max(currentValue - step, min),
        precision,
      );
      setInternalValue(newValue);
      onChange?.(newValue);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      onBlur?.(e);

      const val = e.target.value;

      const numberVal = Number(val);
      if (isNaN(numberVal)) {
        const defaultVal = 0;
        setInternalValue(defaultVal);
        onChange?.(defaultVal);
      }
    };

    return (
      <div
        className={cn(
          "ui-form-control ui-flex ui-flex-row ui-items-stretch ui-rounded",
          {
            "ui-border ui-border-gray-200": bordered,
            "ui-border-offset": borderOffset,
            "ui-bg-gray-200": disabled,
          },
          className,
        )}
        data-theme={dataTheme}
        ref={containerRef}
      >
        <Input
          {...props}
          bordered={false}
          className="ui-w-full ui-transition-all focus:ui-outline-0"
          disabled={disabled}
          max={max}
          min={min}
          onBlur={handleBlur}
          onChange={(e) => {
            handleChange(e.target.value);
          }}
          ref={ref}
          size={size}
          step={step}
          value={internalValue === null ? "" : String(internalValue)}
        />

        {!hideControls && (
          <div className="ui-flex ui-flex-col ui-border-l ui-border-gray-200">
            <Button
              className={cn(
                "ui-h-1/2 ui-min-h-0 ui-p-0 ui-rounded-none ui-rounded-tr " +
                  "hover:ui-bg-gray-50 ui-border-0 ui-text-gray-400" +
                  "hover:ui-text-gray-400 ui-shadow-none",
                {
                  "!ui-bg-gray-200": disabled || (internalValue ?? 0) >= max,
                },
              )}
              disabled={disabled || (internalValue ?? 0) >= max}
              onClick={increment}
              variant="outline"
            >
              <ChevronUpIcon size={iconSize} />
            </Button>
            <Button
              className={cn(
                "ui-h-1/2 ui-min-h-0 ui-p-0 ui-rounded-none ui-rounded-br " +
                  "hover:ui-bg-gray-50 ui-border-0 ui-border-t ui-border-gray-200" +
                  "hover:ui-border-gray-200 ui-text-gray-400 hover:ui-text-gray-400 ui-shadow-none",
                {
                  "!ui-bg-gray-200": disabled || (internalValue ?? 0) <= min,
                },
              )}
              disabled={disabled || (internalValue ?? 0) <= min}
              onClick={decrement}
              variant="outline"
            >
              <ChevronDownIcon size={iconSize} />
            </Button>
          </div>
        )}
      </div>
    );
  },
);

NumberInput.displayName = "NumberInput";

export { NumberInput };
