import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

export type FooterProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    center?: boolean;
  };

const Footer = forwardRef<HTMLDivElement, FooterProps>(
  ({ center, dataTheme, className, ...props }, ref) => {
    const classes = cn("ui-footer", className, {
      "ui-footer-center": center,
    });

    return (
      <div
        role="contentinfo"
        {...props}
        className={classes}
        data-theme={dataTheme}
        ref={ref}
      />
    );
  },
);

Footer.displayName = "Footer";

export default Footer;
