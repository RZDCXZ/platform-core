"use client";

import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

import type { TableAction, TableActionsProps } from "./types";

function TableActionItem<TData = unknown>({
  action,
  data,
}: {
  action: TableAction<TData>;
  data: TData;
}) {
  // 自定义渲染
  if (action.renderAction) {
    return action.renderAction(data);
  }

  const button = (
    <Button
      aria-label={action.label}
      variant="ghost"
      size="sm"
      className={cn("!h-4 !p-0", action.className)}
      onClick={(event) => {
        event.stopPropagation();
        action.handler?.(data);
      }}
    >
      <action.icon size={16} />
    </Button>
  );

  const tooltipButton = (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent>{action.label}</TooltipContent>
    </Tooltip>
  );

  // 处理 link 类型
  if (action.type === "link" && action.href) {
    const href =
      typeof action.href === "function" ? action.href(data) : action.href;
    return (
      <Link
        href={href}
        aria-label={action.label}
        onClick={(event) => event.stopPropagation()}
      >
        {tooltipButton}
      </Link>
    );
  }

  return tooltipButton;
}

export function TableActions<TData = unknown>({
  actions,
  data,
  className,
}: TableActionsProps<TData>) {
  // 过滤掉需要隐藏的操作
  const visibleActions = actions.filter(
    (action) => !action.hidden || !action.hidden(data),
  );

  if (visibleActions.length === 0) {
    return null;
  }

  return (
    <div className={cn("inline-flex w-fit space-x-3", className)}>
      {visibleActions.map((action) => {
        if (action.permissions && action.permissions.length > 0) {
          return (
            <PermissionGuard
              key={action.label}
              requiredPermissions={action.permissions}
            >
              <TableActionItem key={action.label} action={action} data={data} />
            </PermissionGuard>
          );
        }

        return (
          <TableActionItem key={action.label} action={action} data={data} />
        );
      })}
    </div>
  );
}
