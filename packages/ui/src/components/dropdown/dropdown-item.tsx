import type { AnchorHTMLAttributes } from "react";
import { forwardRef } from "react";

type Anchor = AnchorHTMLAttributes<HTMLAnchorElement> & {
  anchor?: boolean;
};

// type NoAnchor = Exclude<Anchor, "anchor"> & { anchor?: false };

// export type DropdownItemProps = Anchor | NoAnchor;
export type DropdownItemProps = Anchor;

const DropdownItem = forwardRef<HTMLAnchorElement, DropdownItemProps>(
  ({ anchor = true, ...props }, ref) => {
    // eslint-disable-next-line jsx-a11y/anchor-has-content -- 模板遗留问题，暂时忽略
    return <li>{anchor ? <a ref={ref} {...props} /> : props.children}</li>;
  },
);

DropdownItem.displayName = "Dropdown Item";

export default DropdownItem;
