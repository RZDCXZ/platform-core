import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentStatus, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export type AlertProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    icon?: ReactNode;
    status?: ComponentStatus;
  };

const Alert = forwardRef<HTMLDivElement, AlertProps>(
  (
    { children, icon, status, dataTheme, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn("ui-alert", className, {
      "ui-alert-info": status === "info",
      "ui-alert-success": status === "success",
      "ui-alert-warning": status === "warning",
      "ui-alert-error": status === "error",
    });

    return (
      <div
        role="alert"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      >
        {icon}
        {children}
      </div>
    );
  },
);

Alert.displayName = "Alert";

export default Alert;
