import * as React from "react";

import { cn } from "@/lib/utils";

type DescriptionContentProps = React.HTMLAttributes<HTMLDivElement>;
function DescriptionContent({
  className,
  children,
  ...props
}: DescriptionContentProps) {
  return (
    <div className={cn("grid gap-6", className)} {...props}>
      {children}
    </div>
  );
}

export { DescriptionContent };
