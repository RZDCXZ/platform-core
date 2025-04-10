import type { HTMLAttributes, ReactNode } from "react";
import { forwardRef } from "react";

export interface DescriptionTitleProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
}

const DescriptionTitle = forwardRef<HTMLParagraphElement, DescriptionTitleProps>(
  ({ title, className, ...props }, ref) => {
    if (!title) return null;

    return (
      <div
        {...props}
        className={`ui-mb-4 ui-text-gray-800 dark:text-base-content/85 ui-py-2 ui-font-bold ui-rounded-[2px] ui-bg-gray-200 ui-px-3 dark:bg-[#14181c] ${className}`}
        ref={ref}
      >
        {title}
      </div>
    );
  }
);

DescriptionTitle.displayName = "DescriptionTitle";

export default DescriptionTitle;
