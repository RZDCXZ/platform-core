import * as React from "react";

import { cn } from "@/lib/utils";

export interface ResponsiveContainerProps
  extends React.ComponentPropsWithoutRef<"div"> {
  /**
   * Optional container name for scoped container queries.
   * Example: containerName="toolbar" => class "@container/toolbar"
   */
  containerName?: string;
  /** Extra classes applied to the inner wrapper */
  innerClassName?: string;
}

export function ResponsiveContainer({
  containerName,
  className,
  innerClassName,
  children,
  ...props
}: ResponsiveContainerProps) {
  const containerClassName = containerName
    ? `@container/${containerName}`
    : "@container";

  return (
    <div
      className={cn(
        containerClassName,
        "w-full min-w-0 overflow-x-auto",
        className,
      )}
      {...props}
    >
      <div className={cn("min-w-full w-max", innerClassName)}>{children}</div>
    </div>
  );
}

