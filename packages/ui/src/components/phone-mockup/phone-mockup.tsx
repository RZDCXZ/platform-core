import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, Ref } from "react";

export type PhoneMockupProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    color?: Omit<ComponentColor, "ghost">;
    innerProps?: HTMLAttributes<HTMLDivElement>;
    innerRef?: Ref<HTMLDivElement>;
  };

const PhoneMockup = forwardRef<HTMLDivElement, PhoneMockupProps>(
  (
    { color, dataTheme, className, children, innerRef, innerProps, ...props },
    ref,
  ): ReactElement => {
    const classes = cn(
      "ui-mockup-phone",
      {
        "ui-border-primary": color === "primary",
        "ui-border-secondary": color === "secondary",
        "ui-border-info": color === "info",
        "ui-border-success": color === "success",
        "ui-border-warning": color === "warning",
        "ui-border-error": color === "error",
      },
      className,
    );

    return (
      <div
        aria-label="Phone mockup"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        <div className="ui-camera" />
        <div className="ui-display">
          <div
            {...innerProps}
            className={cn(
              "ui-artboard ui-artboard-demo ui-phone-1",
              innerProps?.className,
            )}
            ref={innerRef}
          >
            {children}
          </div>
        </div>
      </div>
    );
  },
);

PhoneMockup.displayName = "PhoneMockup";

export default PhoneMockup;
