import type { HTMLAttributes } from "react";
import { forwardRef } from "react";

import { cn } from "../../helpers";
import type { IComponentBaseProps } from "../types";

export type CardBodyProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const CardBody = forwardRef<HTMLDivElement, CardBodyProps>(
  ({ className, ...props }, ref) => (
    <div
      {...props}
      className={cn("ui-card-body ui-gap-6 ui-p-8 ", className)}
      ref={ref}
    />
  ),
);

CardBody.displayName = "CardBody";

export default CardBody;
