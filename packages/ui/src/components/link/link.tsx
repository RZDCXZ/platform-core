import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentColor, IComponentBaseProps } from "../types";
import type { AnchorHTMLAttributes, ReactElement } from "react";

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  IComponentBaseProps & {
    color?: "neutral" | ComponentColor;
    hover?: boolean;
  };

const Link = forwardRef<HTMLAnchorElement, LinkProps>(
  (
    {
      children,
      href = "#",
      color = "neutral",
      hover = true,
      dataTheme,
      className,
      ...props
    },
    ref,
  ): ReactElement => {
    const classes = cn("ui-link", className, {
      "ui-link-neutral": color === "neutral",
      "ui-link-primary": color === "primary",
      "ui-link-secondary": color === "secondary",
      "ui-link-accent": color === "accent",
      "ui-link-info": color === "info",
      "ui-link-success": color === "success",
      "ui-link-warning": color === "warning",
      "ui-link-error": color === "error",
      "ui-link-hover": hover,
    });

    return (
      <a
        rel="noopener noreferrer"
        {...props}
        className={classes}
        data-theme={dataTheme}
        href={href}
        ref={ref}
      >
        {children}
      </a>
    );
  },
);

Link.displayName = "Link";

export default Link;
