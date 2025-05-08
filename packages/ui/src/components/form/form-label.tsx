import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { LabelHTMLAttributes, ReactElement } from "react";

export type FormLabelProps = LabelHTMLAttributes<HTMLLabelElement> &
  IComponentBaseProps & {
    title?: string;
    hidden?: boolean;
  };

const FormLabel = forwardRef<HTMLLabelElement, FormLabelProps>(
  ({ children, title, hidden, className, ...props }, ref): ReactElement => {
    const classes = cn(
      "ui-label",
      {
        hidden,
      },
      className,
    );

    return (
      <label {...props} className={classes}>
        <span className="ui-label-text ui-cursor-pointer" ref={ref}>
          {title}
        </span>
        {children}
      </label>
    );
  },
);

FormLabel.displayName = "FormLabel";

export default FormLabel;
