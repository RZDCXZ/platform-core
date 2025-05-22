import * as React from "react";

import { cn } from "@/lib/utils";

type DescriptionProps = React.HTMLAttributes<HTMLDivElement>;
function Description({ className, children, ...props }: DescriptionProps) {
  return (
    <div className={cn("text-sm", className)} {...props}>
      {children}
    </div>
  );
}

export { Description };
