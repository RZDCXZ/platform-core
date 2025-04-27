import type { HTMLAttributes, ReactElement, ReactNode } from "react";
import { forwardRef } from "react";

export type DescriptionItemProps = HTMLAttributes<HTMLDivElement> & {
  label?: ReactNode;
  layout?: "horizontal" | "vertical";
};
const DescriptionItem = forwardRef<HTMLDivElement, DescriptionItemProps>(
  (
    { label, className, layout = "vertical", children, ...props },
    ref,
  ): ReactElement => {
    return (
      <div
        {...props}
        className={`${layout === "horizontal" ? "ui-flex" : ""} ${className}`}
        ref={ref}
      >
        <div
          className={`ui-h-6 ui-mb-2 ui-text-black/35 dark:text-base-content/35 ${layout === "horizontal" ? "ui-mr-1" : ""}`}
        >
          {label}
        </div>
        <div className="ui-min-h-[24]">{children}</div>
      </div>
    );
  },
);

DescriptionItem.displayName = "DescriptionItem";

export default DescriptionItem;
