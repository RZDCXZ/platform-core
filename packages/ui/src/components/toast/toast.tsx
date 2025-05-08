import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

const horizontalOptions = {
  start: "ui-toast-start",
  center: "ui-toast-center",
  end: "ui-toast-end",
};

const verticalOptions = {
  top: "ui-toast-top",
  middle: "ui-toast-middle",
  bottom: "ui-toast-bottom",
};

export type ToastProps = HTMLAttributes<HTMLDivElement> & {
  horizontal?: keyof typeof horizontalOptions;
  vertical?: keyof typeof verticalOptions;
  className?: string;
} & IComponentBaseProps;

const Toast = forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      horizontal = "end",
      vertical = "bottom",
      className,
      children,
      ...props
    }: ToastProps,
    ref,
  ) => (
    <div
      {...props}
      className={cn(
        "ui-toast",
        horizontalOptions[horizontal],
        verticalOptions[vertical],
        className,
      )}
      ref={ref}
    >
      {children}
    </div>
  ),
);
Toast.displayName = "Toast";
export default Toast;
