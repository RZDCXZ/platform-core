"use client";

import { Trash2, AlertCircle } from "lucide-react";
import Link from "next/link";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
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
    <>
      <SidebarGroup>
        <SidebarGroupLabel>
          <Link
            className={cn({
              active: isMenuActive(routes.apps.snLookup.sn.index.path),
            })}
            href={routes.apps.snLookup.sn.index.path}
          >
            <div className="flex items-center gap-3">
              <span>SN 检索</span>

              <Tooltip>
                <TooltipTrigger>
                  <AlertCircle size={20} />
                </TooltipTrigger>
                <TooltipContent>
                  <p>历史记录为本地记录</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </Link>
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {snHistoryReverse.map((sn) => (
              <SidebarMenuItem key={`sn-${sn}`}>
                <SidebarMenuButton>
                  <Link
                    href={routes.apps.snLookup.sn.baseInfo.path(sn)}
                    title={sn}
                  >
                    <div
                      className={cn(
                        "flex w-[160px] items-center justify-center rounded-lg border border-black px-1 py-0.5 text-sm text-black/35",
                        {
                          "text-primary border-primary": isSnHistoryActive(sn),
                        },
                      )}
                    >
                      <span className="truncate text-[14px]">{sn}</span>
                    </div>
                  </Link>
                </SidebarMenuButton>
                <SidebarMenuAction>
                  <Trash2
                    className="hover:text-error cursor-pointer text-black/35"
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
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>
          <Link
            className={cn({
              active: isMenuActive(routes.apps.snLookup.order.index.path),
            })}
            href={routes.apps.snLookup.order.index.path}
          >
            <div className="flex items-center gap-3">
              <span>订单号 检索</span>

              <Tooltip>
                <TooltipTrigger>
                  <AlertCircle size={20} />
                </TooltipTrigger>
                <TooltipContent>
                  <p>历史记录为本地记录</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </Link>
        </SidebarGroupLabel>
        <SidebarGroupContent>
          <SidebarMenu>
            {orderHistoryReverse.map((order) => (
              <SidebarMenuItem key={`order-${order}`}>
                <SidebarMenuButton>
                  <Link
                    href={routes.apps.snLookup.order.snList.path(order)}
                    title={order}
                  >
                    <div
                      className={cn(
                        "flex w-[160px] items-center justify-center rounded-lg border border-black px-1 py-0.5 text-sm text-black/35",
                        {
                          "text-primary border-primary":
                            isOrderHistoryActive(order),
                        },
                      )}
                    >
                      <span className="truncate text-[14px]">{order}</span>
                    </div>
                  </Link>
                </SidebarMenuButton>
                <SidebarMenuAction>
                  <Trash2
                    className="hover:text-error cursor-pointer text-black/35"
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
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
    </>
  );
}
