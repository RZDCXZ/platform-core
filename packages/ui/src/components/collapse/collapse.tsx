"use client";

import { forwardRef, useRef, useState } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { FocusEvent, HTMLAttributes, ReactElement } from "react";

export type CollapseProps<T extends HTMLElement = HTMLDivElement> =
  HTMLAttributes<T> &
    IComponentBaseProps & {
      checkbox?: boolean;
      icon?: "arrow" | "plus";
      open?: boolean;
      onOpen?: () => void;
      onClose?: () => void;
      onToggle?: () => void;
    };

export const classesFn = ({
  className,
  icon,
  open,
}: Pick<CollapseProps, "className" | "icon" | "open">) =>
  cn("ui-collapse", className, {
    "ui-collapse-arrow": icon === "arrow",
    "ui-collapse-plus": icon === "plus",
    "ui-collapse-open": open === true,
    "ui-collapse-close": open === false,
  });

const Collapse = forwardRef<HTMLDivElement, CollapseProps>(
  (
    {
      children,
      checkbox,
      icon,
      open,
      dataTheme,
      className,
      onOpen,
      onClose,
      onToggle,
      ...props
    },
    ref,
  ): ReactElement => {
    const [isChecked, setIsChecked] = useState(open);
    const checkboxRef = useRef<HTMLInputElement>(null);

    // Handle events for checkbox changes
    const handleCheckboxChange = () => {
      if (onToggle) {
        onToggle();
      }
      if (onOpen && checkboxRef.current?.checked) {
        onOpen();
      } else if (onClose && !checkboxRef.current?.checked) {
        onClose();
      }

      setIsChecked(checkboxRef.current?.checked);
    };

    // Handle blur events, specifically handling open/close for non checkbox types
    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (!checkbox && onToggle) onToggle();
      if (!checkbox && onClose) onClose();
      if (props.onBlur) props.onBlur(event);
    };

    // Handle focus events, specifically handling open/close for non checkbox types
    const handleFocus = (event: FocusEvent<HTMLDivElement>) => {
      if (!checkbox && onToggle) onToggle();
      if (!checkbox && onOpen) onOpen();
      if (props.onFocus) props.onFocus(event);
    };

    return (
      <div
        aria-expanded={open}
        {...props}
        className={classesFn({
          className,
          icon,
          open,
        })}
        data-theme={dataTheme}
        onBlur={handleBlur}
        onFocus={handleFocus}
        ref={ref}
        tabIndex={isChecked === true ? undefined : 0}
      >
        {checkbox ? (
          <input
            className="ui-peer"
            onChange={handleCheckboxChange}
            ref={checkboxRef}
            tabIndex={isChecked === true ? 0 : undefined}
            type="checkbox"
          />
        ) : null}
        {children}
      </div>
    );
  },
);

Collapse.displayName = "Collapse";

export default Collapse;
