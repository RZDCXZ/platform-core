import type { FormHTMLAttributes, ReactElement } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type FormProps = FormHTMLAttributes<HTMLFormElement> &
  IComponentBaseProps;

const Form = forwardRef<HTMLFormElement, FormProps>(
  ({ children, dataTheme, className, ...props }, ref): ReactElement => {
    const classes = cn("ui-form-control", className);

    return (
      // eslint-disable-next-line jsx-a11y/no-redundant-roles -- 模板遗留问题，暂时忽略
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
