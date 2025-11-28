import { ChevronUpIcon, ChevronDownIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

import type { InputHTMLAttributes } from "react";

export type NumberInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange" | "className"
> & {
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  defaultValue?: number;
  value?: number;
  onChange?: (value: number | undefined) => void;
  hideControls?: boolean;
  classNames?: {
    input?: string;
    wrapper?: string;
  };
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  ref?: React.Ref<HTMLInputElement>;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  "aria-invalid"?: boolean; // 添加错误状态支持
};

// 格式化数字，处理精度
const formatNumber = (value: number, precision = 0): number =>
  Number(value.toFixed(precision));

export function NumberInput({
  min = Number.MIN_SAFE_INTEGER,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  precision = 0,
  defaultValue,
  value,
  onChange,
  classNames,
  hideControls = false,
  disabled = false,
  onBlur,
  startIcon,
  endIcon,
  "aria-invalid": ariaInvalid,
  ...props
}: NumberInputProps) {
  const [internalValue, setInternalValue] = useState<number | null>(
    value !== undefined ? value : defaultValue ?? null,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const handleChange = (val: string) => {
    if (val === "") {
      setInternalValue(null);
      onChange?.(undefined);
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

    // 自动去除前后空格
    const val = e.target.value.trim();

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
        "flex h-9 items-center rounded-lg border-[0.5px] bg-transparent py-2 text-sm",
        disabled && "cursor-not-allowed opacity-50",
        ariaInvalid && "border-destructive", // 添加错误样式
        classNames?.wrapper,
      )}
      ref={containerRef}
    >
      {startIcon}
      <Input
        {...props}
        className={cn(
          "outline-hidden placeholder:text-placeholder! flex-1 border-0 px-3 shadow-none focus-visible:ring-0",
          classNames?.input,
        )}
        disabled={disabled}
        max={max}
        min={min}
        onBlur={handleBlur}
        onChange={(e) => {
          handleChange(e.target.value);
        }}
        step={step}
        value={internalValue === null ? "" : String(internalValue)}
      />
      {endIcon}
      {!hideControls && (
        <div className="border-border flex flex-col border-l">
          <Button
            className={cn(
              "p-0! text-muted-foreground hover:bg-muted-50 h-1/2 min-h-0 rounded-none rounded-tr border-0 bg-transparent shadow-none",
              {
                "bg-muted!": disabled || (internalValue ?? 0) >= max,
              },
            )}
            disabled={disabled || (internalValue ?? 0) >= max}
            onMouseDown={(e) => {
              // 解决点击数字加按钮后，输入框失去焦点的问题
              e.preventDefault();
            }}
            onClick={increment}
            variant="outline"
            type="button"
          >
            <ChevronUpIcon />
          </Button>
          <Button
            className={cn(
              "p-0! text-muted-foreground border-border hover:bg-muted-50 h-1/2 min-h-0 rounded-none rounded-br border-0 border-t bg-transparent shadow-none",
              {
                "bg-muted!": disabled || (internalValue ?? 0) <= min,
              },
            )}
            disabled={disabled || (internalValue ?? 0) <= min}
            onMouseDown={(e) => {
              // 解决点击数字减按钮后，输入框失去焦点的问题
              e.preventDefault();
            }}
            onClick={decrement}
            variant="outline"
            type="button"
          >
            <ChevronDownIcon />
          </Button>
        </div>
      )}
    </div>
  );
}
