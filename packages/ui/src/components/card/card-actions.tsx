import type { HTMLAttributes } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type CardActionsProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const CardActions = forwardRef<HTMLDivElement, CardActionsProps>(
  ({ className, ...props }, ref) => (
    <div {...props} className={cn("ui-card-actions", className)} ref={ref} />
  ),
);

CardActions.displayName = "CardActions";

export default CardActions;
