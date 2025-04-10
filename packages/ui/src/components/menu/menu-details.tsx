import type { DetailsHTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

import type { IComponentBaseProps } from "../types";

export type MenuDetailsProps = DetailsHTMLAttributes<HTMLDetailsElement> &
  IComponentBaseProps & {
    label: ReactNode;
    open?: boolean;
  };

const MenuDetails = forwardRef<HTMLDetailsElement, MenuDetailsProps>(
  ({ className, label, open, children, ...props }, ref) => {
    return (
      <details {...props} className={className} open={open} ref={ref}>
        <summary className="ui-whitespace-nowrap">{label}</summary>
        <ul>{children}</ul>
      </details>
    );
  },
);

MenuDetails.displayName = "MenuDetails";

export default MenuDetails;
