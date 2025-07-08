"use client";

import {
  AlertCircle,
  ChevronLeft,
  FileDigit,
  Hash,
  Trash2,
} from "lucide-react";
import Link from "next/link";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
} from "@/components/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { routes } from "@/lib/route";
import { cn } from "@/lib/utils";

import { useSnLookup } from "./use-sn-lookup";

export function SnLookupLeftbar() {
  const {
    snHistory,
    orderHistory,
    removeSnHistory,
    removeOrderHistory,
    isLoaded,
    isOrderHistoryActive,
    isMenuActive,
    isSnHistoryActive,
  } = useSnLookup();

  if (!isLoaded) {
    return null;
  }

  const snHistoryReverse = snHistory.length > 0 ? [...snHistory].reverse() : [];
  const orderHistoryReverse =
    orderHistory.length > 0 ? [...orderHistory].reverse() : [];
  return (
    <div className="mt-2 flex flex-col gap-0.5">
      <span className="text-foreground/60 mb-1.5 px-5 text-sm font-medium">
        SN 查询
      </span>
      <SidebarGroup className="py-0">
        <Collapsible defaultOpen>
          <CollapsibleTrigger asChild className="group/collapsible">
            <SidebarGroupLabel
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3",
                {
                  "bg-sidebar-primary": isMenuActive(
                    routes.apps.snLookup.sn.index.path,
                  ),
                },
              )}
            >
              <Link href={routes.apps.snLookup.sn.index.path}>
                <div className="text-foreground flex items-center gap-1">
                  <Hash size={16} />
                  <span className="text-sm">SN 检索</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <AlertCircle size={16} />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>历史记录为本地记录</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </Link>
              <ChevronLeft className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-[-90deg]" />
            </SidebarGroupLabel>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub className="mr-1.5 px-0 pl-2">
              {snHistoryReverse.map((sn) => (
                <SidebarMenuItem
                  key={`sn-${sn}`}
                  className={cn("rounded-lg hover:bg-transparent", {
                    "bg-sidebar-primary": isSnHistoryActive(sn),
                  })}
                >
                  <Link
                    href={routes.apps.snLookup.sn.baseInfo.path(sn)}
                    title={sn}
                  >
                    <SidebarMenuButton className="cursor-pointer rounded-lg">
                      <div
                        className={cn(
                          "text-foreground flex max-w-[170px] items-center justify-center px-1 py-0.5 text-sm",
                        )}
                      >
                        <span className="truncate text-sm">{sn}</span>
                      </div>
                    </SidebarMenuButton>
                  </Link>
                  <SidebarMenuAction>
                    <Trash2
                      className="hover:text-error text-foreground cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeSnHistory(sn);
                      }}
                      size={16}
                    />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      </SidebarGroup>

      <SidebarGroup className="py-0">
        <Collapsible defaultOpen>
          <CollapsibleTrigger asChild className="group/collapsible">
            <SidebarGroupLabel
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3",
                {
                  "bg-sidebar-primary": isMenuActive(
                    routes.apps.snLookup.order.index.path,
                  ),
                },
              )}
            >
              <Link href={routes.apps.snLookup.order.index.path}>
                <div className="text-foreground flex items-center gap-1">
                  <FileDigit size={16} />
                  <span className="text-sm">订单号检索</span>
                  <Tooltip>
                    <TooltipTrigger>
                      <AlertCircle size={16} />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>历史记录为本地记录</p>
                    </TooltipContent>
                  </Tooltip>
                </div>
              </Link>
              <ChevronLeft className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-[-90deg]" />
            </SidebarGroupLabel>
          </CollapsibleTrigger>

          <CollapsibleContent>
            <SidebarMenuSub className="mr-1.5 px-0 pl-2">
              {orderHistoryReverse.map((order) => (
                <SidebarMenuItem
                  key={`order-${order}`}
                  className={cn("rounded-lg hover:bg-transparent", {
                    "bg-sidebar-primary": isOrderHistoryActive(order),
                  })}
                >
                  <Link
                    href={routes.apps.snLookup.order.snList.path(order)}
                    title={order}
                  >
                    <SidebarMenuButton className="cursor-pointer rounded-lg">
                      <div
                        className={cn(
                          "text-foreground flex max-w-[170px] items-center justify-center px-1 py-0.5 text-sm",
                        )}
                      >
                        <span className="truncate text-sm">{order}</span>
                      </div>
                    </SidebarMenuButton>
                  </Link>
                  <SidebarMenuAction>
                    <Trash2
                      className="hover:text-error text-foreground cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeOrderHistory(order);
                      }}
                      size={16}
                    />
                  </SidebarMenuAction>
                </SidebarMenuItem>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      </SidebarGroup>
    </div>
  );
}
