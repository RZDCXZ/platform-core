import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { InputHTMLAttributes, ReactElement } from "react";

export type RadioTabProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & {
  active?: boolean;
  disabled?: boolean;
  label: string;
  name: string;
  contentClassName?: string;
};

const RadioTab = forwardRef<HTMLInputElement, RadioTabProps>(
  (
    {
      children,
      className,
      active,
      label,
      disabled,
      name,
      contentClassName,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-tab", className, {
      "ui-tab-active": active,
      "ui-tab-disabled": disabled,
    });
    const contentClasses = cn("ui-tab-content", contentClassName);

    return (
      <>
        <input
          aria-label={label}
          className={classes}
          disabled={disabled}
          name={name}
          role="tab"
          type="radio"
          {...props}
          ref={ref}
        />
        <div className={contentClasses}>{children}</div>
      </>
    );
  },
);

RadioTab.displayName = "RadioTab";

export default RadioTab;
