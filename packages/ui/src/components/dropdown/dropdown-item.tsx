import { forwardRef } from "react";

import type { AnchorHTMLAttributes } from "react";

type Anchor = AnchorHTMLAttributes<HTMLAnchorElement> & {
  anchor?: boolean;
};

// type NoAnchor = Exclude<Anchor, "anchor"> & { anchor?: false };

// export type DropdownItemProps = Anchor | NoAnchor;
export type DropdownItemProps = Anchor;

const DropdownItem = forwardRef<HTMLAnchorElement, DropdownItemProps>(
  ({ anchor = true, ...props }, ref) => (
    <li>{anchor ? <a ref={ref} {...props} /> : props.children}</li>
  ),
);

DropdownItem.displayName = "Dropdown Item";

export default DropdownItem;
