"use client";

import { type ReactNode } from "react";

import { cn } from "@repo/ui/helpers";

export interface FormItemProps {
  children: ReactNode;
  className?: string;
  /** 在md断点下占用的列数 */
  span?: 1 | 2 | 3 | 4;
}

export function FormItem({ children, className, span = 1 }: FormItemProps) {
  return (
    <div
      className={cn(className, {
        "md:col-span-2": span === 2,
        "md:col-span-3": span === 3,
        "md:col-span-4": span === 4,
      })}
    >
      {children}
    </div>
  );
}
