import type { InputHTMLAttributes, ReactElement } from "react";
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";

import type { ColorResult } from "react-color";
import { ChromePicker } from "react-color";

import { cn } from "../../helpers";
import type {
  ComponentColor,
  ComponentSize,
  IComponentBaseProps,
} from "../types";

export type ColorFormat = "rgb" | "hex" | "hsl";

export type ColorPickerProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "size" | "color" | "value" | "defaultValue"
> &
  IComponentBaseProps & {
    bordered?: boolean;
    borderOffset?: boolean;
    size?: ComponentSize;
    color?: ComponentColor;
    allowClear?: boolean;
    defaultValue?: string;
    value?: string;
    defaultFormat?: ColorFormat;
    disabled?: boolean;
    readonly?: boolean;
    showText?: boolean;
    showAlpha?: boolean;
    placeholder?: string;
    onChange?: (color: string) => void;
    onChangeComplete?: (color: string) => void;
  };

export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      bordered = true,
      borderOffset,
      size,
      color,
      dataTheme,
      className,
      allowClear = false,
      defaultValue,
      value,
      defaultFormat = "hex",
      disabled = false,
      readonly = false,
      showText = false,
      showAlpha = false,
      placeholder = "请选择颜色",
      onChange,
      onChangeComplete,
    },
    ref,
  ): ReactElement => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentColor, setCurrentColor] = useState(
      value || defaultValue || "",
    );
    const pickerRef = useRef<HTMLDivElement>(null);
    const isInitialMount = useRef(true);
    const prevColorRef = useRef(value || defaultValue || "");

    const classes = cn(
      "ui-input ui-flex ui-items-center ui-w-fit",
      className,
      {
        "ui-input-lg": size === "lg",
        "ui-input-md": size === "md",
        "ui-input-sm": size === "sm",
        "ui-input-xs": size === "xs",
        "ui-input-primary": color === "primary",
        "ui-input-bordered": bordered,
        "focus:ui-outline-offset-0": !borderOffset,
        "ui-cursor-pointer": !disabled && !readonly,
        "ui-opacity-50 ui-cursor-not-allowed": disabled,
        "ui-cursor-default": readonly,
      },
      "!ui-p-1",
    );

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          pickerRef.current &&
          !pickerRef.current.contains(event.target as Node)
        ) {
          setIsOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);

    useEffect(() => {
      setCurrentColor(value || defaultValue || "");
      prevColorRef.current = value || defaultValue || "";
    }, [value, defaultValue]);

    useEffect(() => {
      if (isInitialMount.current) {
        isInitialMount.current = false;
        return;
      }

      if (
        !isOpen &&
        onChangeComplete &&
        currentColor !== prevColorRef.current
      ) {
        prevColorRef.current = currentColor;
        onChangeComplete(currentColor);
      }
    }, [isOpen, onChangeComplete, currentColor]);

    const handleColorChange = useCallback(
      (colorResult: ColorResult) => {
        let colorValue: string;
        let r: number, g: number, b: number, a: number | undefined;
        let h: number, s: number, l: number, alpha: number | undefined;

        switch (defaultFormat) {
          case "rgb":
            ({ r, g, b, a } = colorResult.rgb);
            colorValue =
              a !== undefined && a !== 1
                ? `rgba(${r}, ${g}, ${b}, ${a})`
                : `rgb(${r}, ${g}, ${b})`;
            break;
          case "hsl":
            ({ h, s, l, a: alpha } = colorResult.hsl);
            colorValue =
              alpha !== undefined && alpha !== 1
                ? `hsla(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%, ${alpha})`
                : `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
            break;
          case "hex":
          default:
            colorValue = colorResult.hex;
            break;
        }

        setCurrentColor(colorValue);
        onChange?.(colorValue);
      },
      [defaultFormat, onChange],
    );

    const handleClear = (e: React.MouseEvent) => {
      e.stopPropagation();
      setCurrentColor("");
      onChange?.("");
      setIsOpen(false);
    };

    const handleClick = () => {
      if (!disabled && !readonly) {
        setIsOpen(!isOpen);
      }
    };

    return (
      <div className="ui-relative ui-inline-block" ref={ref}>
        <div className={classes} data-theme={dataTheme} onClick={handleClick}>
          <div
            className={cn(
              "ui-h-full ui-aspect-square ui-rounded ui-shadow-[inset_0px_0px_0px_1px_rgba(0,0,0,0.06)]",
            )}
            style={{ backgroundColor: currentColor || "transparent" }}
          />
          {showText ? (
            <span
              className={cn("ui-ml-2 ui-mr-1", {
                "ui-text-gray-400": !currentColor,
              })}
            >
              {currentColor || placeholder}
            </span>
          ) : null}
        </div>
        {isOpen && !disabled && !readonly ? (
          <div className="ui-absolute ui-z-10 ui-mt-2" ref={pickerRef}>
            <div className="ui-bg-white ui-rounded ui-shadow-[0_0_8px_rgba(0,0,0,0.15)] overflow-hidden">
              {allowClear ? (
                <div className="ui-flex ui-justify-end ui-p-2 ui-border-b">
                  <button
                    className="ui-w-6 ui-h-6 ui-rounded ui-border ui-border-gray-200 ui-bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAIAAADZF8uwAAAAGUlEQVQYV2M4gwH+YwCGIasIUwhT25BVBADtzYNYrHvv4gAAAABJRU5ErkJggg==')]"
                    onClick={handleClear}
                    title="Clear Color"
                  >
                    <div className="ui-w-full ui-h-full ui-rounded ui-relative">
                      <div className="ui-absolute ui-inset-0 ui-bg-white/50" />
                      <div className="ui-absolute ui-inset-0 ui-flex ui-items-center ui-justify-center">
                        <div className="ui-w-6 ui-h-0.5 ui-bg-red-500 -ui-rotate-45" />
                      </div>
                    </div>
                  </button>
                </div>
              ) : null}
              <ChromePicker
                className="!ui-shadow-none"
                color={currentColor}
                disableAlpha={!showAlpha || defaultFormat === "hex"}
                onChangeComplete={handleColorChange}
              />
            </div>
          </div>
        ) : null}
      </div>
    );
  },
);

ColorPicker.displayName = "ColorPicker";
