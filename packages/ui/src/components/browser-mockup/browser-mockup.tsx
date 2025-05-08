import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, Ref } from "react";

export type BrowserMockupProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    url: string;
    variant?: "border" | "background";
    inputClassName?: string;
    innerClassName?: string;
    inputRef?: Ref<HTMLDivElement>;
    innerRef?: Ref<HTMLDivElement>;
  };

const BrowserMockup = forwardRef<HTMLDivElement, BrowserMockupProps>(
  (
    {
      dataTheme,
      className,
      inputClassName,
      innerClassName,
      children,
      url,
      variant = "border",
      inputRef,
      innerRef,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn(
      "ui-mockup-browser ui-border",
      {
        "ui-border-base-300": variant === "border",
        "ui-bg-base-300": variant === "background",
      },
      className,
    );

    const inputClasses = cn(
      "ui-input",
      {
        "ui-border-base-300": variant === "border",
      },
      inputClassName,
    );

    const innerClasses = cn(
      "flex justify-center px-4 py-16 ",
      {
        "ui-border-t ui-border-base-300": variant === "border",
        "ui-bg-base-200": variant === "background",
      },
      innerClassName,
    );

    return (
      <div
        aria-label="Browser mockup"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        <div className="ui-mockup-browser-toolbar">
          <div className={inputClasses} ref={inputRef}>
            {url}
          </div>
        </div>
        <div className={innerClasses} ref={innerRef}>
          {children}
        </div>
      </div>
    );
  },
);

BrowserMockup.displayName = "BrowserMockup";

export default BrowserMockup;
