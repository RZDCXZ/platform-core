import { forwardRef } from "react";

import type { HTMLAttributes, ReactElement, ReactNode } from "react";

export type DescriptionItemProps = HTMLAttributes<HTMLDivElement> & {
  label?: ReactNode;
  layout?: "horizontal" | "vertical";
};
const DescriptionItem = forwardRef<HTMLDivElement, DescriptionItemProps>(
  (
    { label, className, layout = "vertical", children, ...props },
    ref,
  ): ReactElement => (
    <div
      {...props}
      className={`${layout === "horizontal" ? "ui-flex" : ""} ${className}`}
      ref={ref}
    >
      <div
        className={`dark:text-base-content/35 ui-mb-2 ui-h-6 ui-text-black/35 ${layout === "horizontal" ? "ui-mr-1" : ""}`}
      >
        {label}
      </div>
      <div className="ui-min-h-[24]">{children}</div>
    </div>
  ),
);

DescriptionItem.displayName = "DescriptionItem";

export default DescriptionItem;
