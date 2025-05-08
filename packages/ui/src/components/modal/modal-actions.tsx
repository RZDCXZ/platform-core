import { forwardRef } from "react";

import { cn } from "../../helpers";

import type { IComponentBaseProps } from "../types";
import type { HTMLAttributes } from "react";

export type ModalActionsProps = HTMLAttributes<HTMLDivElement> &
  IComponentBaseProps;

const ModalActions = forwardRef<HTMLDivElement, ModalActionsProps>(
  ({ children, className, ...props }, ref) => {
    const classes = cn("ui-modal-action", className);
    return (
      <div {...props} className={classes} ref={ref}>
        {children}
      </div>
    );
  },
);

ModalActions.displayName = "ModalActions";

export default ModalActions;
