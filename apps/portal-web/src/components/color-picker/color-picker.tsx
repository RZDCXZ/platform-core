/* eslint-disable @typescript-eslint/no-unsafe-argument -- 历史遗留问题  */
/* eslint-disable @typescript-eslint/no-unsafe-member-access -- 历史遗留问题 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment -- 历史遗留问题 */
import { forwardRef, useCallback, useEffect, useRef, useState } from "react";
import { ChromePicker } from "react-color";

import { cn } from "@/lib/utils";

import type { InputHTMLAttributes, ReactElement } from "react";
import type { ColorResult } from "react-color";

export type ColorFormat = "rgb" | "hex" | "hsl";

export type ColorPickerProps = InputHTMLAttributes<HTMLInputElement> & {
  allowClear?: boolean;
  defaultFormat?: ColorFormat;
  disabled?: boolean;
  readonly?: boolean;
  value?: string;
  defaultValue?: string;
  showText?: boolean;
  showAlpha?: boolean;
  placeholder?: string;
  onChange?: (color: string) => void;
  onChangeComplete?: (color: string) => void;
};

export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      className,
      allowClear = false,
      defaultValue,
      value,
      readonly,
      disabled,
      defaultFormat = "hex",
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
      "flex h-8 w-fit items-center !p-1 pl-3 pr-3 text-sm leading-8",
      className,
      !disabled && !readonly && "cursor-pointer",
      disabled && "cursor-not-allowed opacity-50",
      readonly && "cursor-default",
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
        switch (defaultFormat) {
          case "rgb": {
            const { r, g, b, a } = colorResult.rgb;
            colorValue =
              a !== undefined && a !== 1
                ? `rgba(${r}, ${g}, ${b}, ${a})`
                : `rgb(${r}, ${g}, ${b})`;
            break;
          }
          case "hsl": {
            const { h, s, l, a: alpha } = colorResult.hsl;
            colorValue =
              alpha !== undefined && alpha !== 1
                ? `hsla(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%, ${alpha})`
                : `hsl(${Math.round(h)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
            break;
          }
          case "hex":
          default: {
            colorValue = colorResult.hex;
            break;
          }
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
      <div className="relative" ref={ref}>
        <div className={classes} onClick={handleClick}>
          <div
            className={cn(
              "aspect-square h-full rounded shadow-[inset_0px_0px_0px_1px_rgba(0,0,0,0.06)]",
            )}
            style={{ backgroundColor: currentColor || "transparent" }}
          />
          {showText ? (
            <span
              className={cn("ml-2 mr-1", {
                "text-gray-400": !currentColor,
              })}
            >
              {currentColor || placeholder}
            </span>
          ) : null}
        </div>
        {isOpen && !disabled && !readonly ? (
          <div className="absolute z-10 mt-2" ref={pickerRef}>
            <div className="overflow-hidden rounded bg-white shadow-[0_0_8px_rgba(0,0,0,0.15)]">
              {allowClear ? (
                <div className="flex justify-end border-b p-2">
                  <button
                    className="size-6 rounded border border-gray-200 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAMCAIAAADZF8uwAAAAGUlEQVQYV2M4gwH+YwCGIasIUwhT25BVBADtzYNYrHvv4gAAAABJRU5ErkJggg==')]"
                    onClick={handleClear}
                    title="Clear Color"
                  >
                    <div className="relative size-full rounded">
                      <div className="absolute inset-0 bg-white/50" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="h-0.5 w-6 -rotate-45 bg-red-500" />
                      </div>
                    </div>
                  </button>
                </div>
              ) : null}
              <ChromePicker
                className="!shadow-none"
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
