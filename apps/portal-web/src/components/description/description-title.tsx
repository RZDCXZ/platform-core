import * as React from "react";

import { cn } from "@/lib/utils";

interface DescriptionTitleProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
}
function DescriptionTitle({
  title,
  className,
  ...props
}: DescriptionTitleProps) {
  if (!title) return null;
  return (
    <div
      className={cn(
        "dark:text-base-content/85 mb-4 rounded-[2px] bg-gray-200 px-3 py-2 font-bold text-gray-800 dark:bg-[#14181c]",
        className,
      )}
      {...props}
    >
      {title}
    </div>
  );
}

export { DescriptionTitle };
