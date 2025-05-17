import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { ComponentSize, IComponentBaseProps } from "../types";
import type { HTMLAttributes, ReactElement } from "react";

export type CardProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps & {
    bordered?: boolean;
    imageFull?: boolean;

    // responsive props
    normal?: ComponentSize | boolean; // Applies default paddings
    compact?: ComponentSize | boolean; // Applies smaller padding
    side?: ComponentSize | boolean; // The image in <figure> will be on to the side
  };

type ModifierMap = Record<string, Record<string, string | undefined>>;

const DYNAMIC_MODIFIERS: ModifierMap = {
  compact: {
    true: "ui-card-compact",
    xs: "xs:ui-card-compact",
    sm: "sm:ui-card-compact",
    md: "md:ui-card-compact",
    lg: "lg:ui-card-compact",
  },
  normal: {
    true: "ui-card-normal",
    xs: "xs:ui-card-normal",
    sm: "sm:ui-card-normal",
    md: "md:ui-card-normal",
    lg: "lg:ui-card-normal",
  },
  side: {
    true: "ui-card-side",
    xs: "xs:ui-card-side",
    sm: "sm:ui-card-side",
    md: "md:ui-card-side",
    lg: "lg:ui-card-side",
  },
};

const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    { bordered = true, imageFull, normal, compact, side, className, ...props },
    ref,
  ): ReactElement => {
    const classes = cn(
      "ui-card bg-base-100 ui-rounded-[8px] border-none",
      className,
      {
        "ui-card-bordered": bordered,
        "ui-image-full": imageFull,
        [(compact && DYNAMIC_MODIFIERS.compact[compact.toString()]) || ""]:
          compact,
        [(normal && DYNAMIC_MODIFIERS.normal[normal.toString()]) || ""]: normal,
        [(side && DYNAMIC_MODIFIERS.side[side.toString()]) || ""]: side,
      },
    );

    return <div aria-label="Card" {...props} className={classes} ref={ref} />;
  },
);

Card.displayName = "Card";

export default Card;
