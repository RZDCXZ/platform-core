"use client";

import { ReactNode } from "react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface BaseSheetProps {
  /**
   * 控制 Sheet 是否打开
   */
  open: boolean;
  /**
   * Sheet 打开状态变化的回调
   */
  onOpenChange: (open: boolean) => void;
  /**
   * Sheet 标题
   */
  title: ReactNode;
  /**
   * Sheet 内容
   */
  children: ReactNode;
  /**
   * Sheet 出现的方向
   */
  side?: "top" | "right" | "bottom" | "left";
  /**
   * 自定义 SheetContent 的类名
   */
  contentClassName?: string;
  /**
   * 自定义 SheetTitle 的类名
   */
  titleClassName?: string;
}

export function BaseSheet({
  open,
  onOpenChange,
  title,
  children,
  side = "right",
  contentClassName,
  titleClassName,
}: BaseSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className={cn("bg-background min-w-[460px] gap-0 pb-4", contentClassName)}
        side={side}
      >
        <SheetHeader className="border-b">
          <SheetTitle
            className={cn(
              "text-foreground/80 border-border inline-flex items-center justify-between text-sm font-medium",
              titleClassName,
            )}
          >
            {title}
          </SheetTitle>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  );
}
