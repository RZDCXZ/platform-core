import * as React from "react";

import { cn } from "@/lib/utils";

type DescriptionItemProps = React.HTMLAttributes<HTMLDivElement> & {
  label?: React.ReactNode;
  layout?: "horizontal" | "vertical";
};
function DescriptionItem({
  label,
  className,
  layout = "vertical",
  children,
  ...props
}: DescriptionItemProps) {
  return (
    <div
      className={cn(layout === "horizontal" && "flex", className)}
      {...props}
    >
      <div
        className={cn(
          "dark:text-base-content/35 text-foreground/60 mb-2 h-5",
          layout === "horizontal" && "mr-1",
        )}
      >
        {label}
      </div>
      <div className="min-h-[20px] whitespace-pre-line break-words">{children}</div>
    </div>
  );
}

export { DescriptionItem };
