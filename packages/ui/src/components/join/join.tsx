import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type JoinProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    responsive?: boolean;
    vertical?: boolean;
    horizontal?: boolean;
  };

const Join = forwardRef<HTMLDivElement, JoinProps>(
  (
    {
      dataTheme,
      className,
      children,
      responsive = false,
      vertical = false,
      horizontal,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn(
      "ui-join",
      {
        "ui-join-vertical": !responsive && vertical,
        "ui-join-horizontal": !responsive && horizontal,
        "ui-join-vertical lg:ui-join-horizontal": responsive,
      },
      className,
    );

    return (
      <div
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
        role="group"
      >
        {children}
      </div>
    );
  },
);

Join.displayName = "Join";

export default Join;
