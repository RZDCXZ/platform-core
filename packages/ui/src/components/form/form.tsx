import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { FormHTMLAttributes, ReactElement } from "react";

export type FormProps = FormHTMLAttributes<HTMLFormElement> &
  IComponentBaseProps;

const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ children, dataTheme, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-form-control", className);

    return (
      <form
        role="form"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {children}
      </form>
    );
  },
);

Form.displayName = "Form";

export default Form;
