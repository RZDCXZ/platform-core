import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { HTMLAttributes } from "react";

export type FooterTitleProps = HTMLAttributes<HTMLSpanElement>;

const FooterTitle = forwardRef<HTMLSpanElement, FooterTitleProps>(
  ({ className, ...props }, ref) => {
    const classes = cn("ui-footer-title", className);

    return <span {...props} className={classes} ref={ref} />;
  },
);

FooterTitle.displayName = "Footer Title";

export default FooterTitle;
