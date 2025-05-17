import { Children, cloneElement, forwardRef, isValidElement } from "react";

import { cn } from "../../helpers";
import { bgColors, brandColors, componentStatuses } from "../constants";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export const windowMockupColors = [
  ...bgColors,
  ...brandColors,
  ...componentStatuses,
] as const;

type WindowMockupColors = (typeof windowMockupColors)[number];

export type WindowMockupProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    frameColor?: WindowMockupColors;
    backgroundColor?: WindowMockupColors;
    border?: boolean;
    borderColor?: WindowMockupColors;
  };

const WindowMockup = forwardRef<HTMLDivElement, WindowMockupProps>(
  (
    {
      border,
      borderColor,
      backgroundColor,
      frameColor,
      dataTheme,
      className,
      children,
      ...props
    },
    ref,
  ): ReactElement => {
    // Set border color to framecolor or 'bg-base-300', if border color is not defined
    const borderColorValue = borderColor
      ? borderColor
      : frameColor || "base-300";

    const classes = cn(
      "mockup-window",
      border && `border border-${borderColorValue}`,
      {
        "ui-border-primary": borderColorValue === "primary",
        "ui-border-secondary": borderColorValue === "secondary",
        "ui-border-accent": borderColorValue === "accent",
        "ui-border-info": borderColorValue === "info",
        "ui-border-success": borderColorValue === "success",
        "ui-border-warning": borderColorValue === "warning",
        "ui-border-error": borderColorValue === "error",
        "ui-border-base-100": borderColorValue === "base-100",
        "ui-border-base-200": borderColorValue === "base-200",
        "ui-border-base-300": borderColorValue === "base-300",
        "ui-border-neutral": borderColorValue === "neutral",
        "ui-bg-primary": frameColor === "primary",
        "ui-bg-secondary": frameColor === "secondary",
        "ui-bg-accent": frameColor === "accent",
        "ui-bg-info": frameColor === "info",
        "ui-bg-success": frameColor === "success",
        "ui-bg-warning": frameColor === "warning",
        "ui-bg-error": frameColor === "error",
        "ui-bg-base-100": frameColor === "base-100",
        "ui-bg-base-200": frameColor === "base-200",
        "ui-bg-base-300": frameColor === "base-300",
        "ui-bg-neutral": frameColor === "neutral",
      },
      className,
    );

    // If border is true, then we need to add the border-t and padding classes to the children
    // if more than one child is passed in, or the single child is not a valid element, then we need to wrap the child/children in a div

    const numChildren = Children.count(children);
    const firstChild = numChildren > 0 && Children.toArray(children)[0];

    // List of classes that child element will have
    const innerClasses = cn(
      backgroundColor && `ui-bg-${backgroundColor}`,
      border && `ui-border-t ui-border-${borderColorValue}`,
      "ui-p-4",
    );

    // Add the innerClasses to the child element, merging classNames if existing, or wrapping with div and adding innerClasses
    const innerEl =
      firstChild && isValidElement(firstChild) ? (
        cloneElement(firstChild as ReactElement, {
          // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument -- 模板遗留问题，暂时忽略
          className: cn(innerClasses, firstChild.props.className),
        })
      ) : (
        <div className={innerClasses}>{children}</div>
      );

    return (
      <div
        aria-label="Window mockup"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {innerEl}
      </div>
    );
  },
);

WindowMockup.displayName = "WindowMockup";

export default WindowMockup;
