import { forwardRef } from "react";

import type { LiHTMLAttributes, ReactElement } from "react";

export type BreadcrumbsItemProps = LiHTMLAttributes<HTMLLIElement> & {
  href?: string;
};

const BreadcrumbsItem = forwardRef<HTMLLIElement, BreadcrumbsItemProps>(
  ({ children, href, ...props }, ref): ReactElement => (
    <li {...props} ref={ref}>
      {href ? <a href={href}>{children}</a> : <>{children}</>}
    </li>
  ),
);

BreadcrumbsItem.displayName = "BreadcrumbsItem";

export default BreadcrumbsItem;
