"use client";

import { cn } from "@repo/ui/helpers";
import React, { Children, isValidElement, type ReactNode } from "react";

import { FormAction } from "./form-action";

export interface FormLayoutProps {
  children: ReactNode;
  className?: string;
  /** 布局方式，默认为vertical */
  layout?: "vertical" | "horizontal";
  /** 组间距，默认为5 */
  groupGap?: number;
}

export function FormLayout({
  children,
  className,
  layout = "vertical",
  groupGap = 5,
}: FormLayoutProps) {
  // 分离表单内容和按钮组
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 历史遗留问题
  const formGroups: React.ReactElement<any>[] = [];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 历史遗留问题
  const actions: React.ReactElement<any>[] = [];

  Children.forEach(children, (child) => {
    if (isValidElement(child)) {
      if (child.type === FormAction) {
        actions.push(child);
      } else {
        formGroups.push(child);
      }
    }
  });

  return (
    <div>
      <div
        className={cn(
          "grid",
          {
            "grid-cols-1": layout === "vertical",
            "grid-cols-1 md:grid-cols-2 md:items-stretch":
              layout === "horizontal",
          },
          `gap-${groupGap}`,
          className,
        )}
      >
        {formGroups}
      </div>
      {actions}
    </div>
  );
}
