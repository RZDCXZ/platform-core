"use client";

import { cn } from "@repo/ui/helpers";
import { type ReactNode } from "react";

export interface FormActionProps {
  children: ReactNode;
  /** 自定义类名
   * 可以通过以下类名控制对齐方式：
   * - justify-start：靠左对齐
   * - justify-center：居中对齐
   * - justify-end：靠右对齐（默认）
   */
  className?: string;
}

export function FormAction({ children, className }: FormActionProps) {
  return (
    <div className={cn("flex w-full justify-end gap-3 p-5", className)}>
      {children}
    </div>
  );
}
