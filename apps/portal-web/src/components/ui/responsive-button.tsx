import * as React from "react";

import { cn } from "@/lib/utils";

import { Button, buttonVariants } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

import type { VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";

export interface ResponsiveButtonProps
  extends React.ComponentProps<"button">,
    VariantProps<typeof buttonVariants> {
  icon: LucideIcon;
  label: string;
  asChild?: boolean;
}

export function ResponsiveButton({
  icon: Icon,
  label,
  className,
  ...props
}: ResponsiveButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button className={cn("items-center gap-1.5", className)} {...props}>
          <Icon size={16} />
          <span className="@3xl:inline hidden">{label}</span>
        </Button>
      </TooltipTrigger>
      <TooltipContent className="@3xl:hidden">{label}</TooltipContent>
    </Tooltip>
  );
}
