import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { ElementType, HTMLAttributes } from "react";

export type CardTitleProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    tag?: ElementType;
  };

const CardTitle = forwardRef<HTMLElement, CardTitleProps>(
  ({ className, tag = "div", ...props }, ref) => {
    const Tag = tag;

    return (
      <Tag {...props} className={cn("ui-card-title", className)} ref={ref} />
    );
  },
);

CardTitle.displayName = "CardTitle";

export default CardTitle;
