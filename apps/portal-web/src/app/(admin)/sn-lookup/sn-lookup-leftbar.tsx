"use client";

import {
  AlertCircle,
  ChevronLeft,
  FileDigit,
  Hash,
  PersonStanding,
  CreditCard,
  Trash2,
  Gift,
} from "lucide-react";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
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
import { permissions, routes } from "@/lib/route";
import { cn } from "@/lib/utils";

import { useSnLookup } from "./use-sn-lookup";

export function SnLookupLeftbar() {
  const {
    snHistory,
    orderHistory,
    accountHistory,
    removeSnHistory,
    removeOrderHistory,
    removeAccountHistory,
    isLoaded,
    isOrderHistoryActive,
    isMenuActive,
    isSnHistoryActive,
    deviceGiftCardHistory,
    removeDeviceGiftCardHistory,
    isDeviceGiftCardHistoryActive,
    isAccountHistoryActive,
    figurineCardCodeHistory,
    isFigurineCardHistoryActive,
    removeFigurineCardHistory,
  } = useSnLookup();

  if (!isLoaded) {
    return null;
  }

  const snHistoryReverse =
    snHistory?.length > 0 ? [...snHistory].reverse() : [];
  const orderHistoryReverse =
    orderHistory?.length > 0 ? [...orderHistory].reverse() : [];
  const deviceGiftCardCodeHistoryReverse =
    deviceGiftCardHistory?.length > 0
      ? [...deviceGiftCardHistory].reverse()
      : [];
  const accountHistoryReverse =
    accountHistory?.length > 0 ? [...accountHistory].reverse() : [];
  const figurineCardCodeHistoryReverse =
    figurineCardCodeHistory?.length > 0
      ? [...figurineCardCodeHistory].reverse()
      : [];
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

      <PermissionGuard requiredPermissions={[permissions.sn.viewAccount]}>
        <SidebarGroup className="py-0">
          <Collapsible defaultOpen>
            <CollapsibleTrigger asChild className="group/collapsible">
              <SidebarGroupLabel
                className={cn(
                  "flex w-full items-center justify-between rounded-lg px-3",
                  {
                    "bg-sidebar-primary": isMenuActive(
                      routes.apps.snLookup.account.index.path,
                    ),
                  },
                )}
              >
                <Link href={routes.apps.snLookup.account.index.path}>
                  <div className="text-foreground flex items-center gap-1">
                    <PersonStanding size={16} />
                    <span className="text-sm">账号检索</span>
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
                {accountHistoryReverse?.map((account) => (
                  <SidebarMenuItem
                    key={`account-${account.id}`}
                    className={cn("rounded-lg hover:bg-transparent", {
                      "bg-sidebar-primary": isAccountHistoryActive(account),
                    })}
                  >
                    <Link
                      href={routes.apps.snLookup.account.baseInfo.path(
                        account.id,
                      )}
                      title={account.phone}
                    >
                      <SidebarMenuButton className="cursor-pointer rounded-lg">
                        <div
                          className={cn(
                            "text-foreground flex max-w-[170px] items-center justify-center px-1 py-0.5 text-sm",
                          )}
                        >
                          <span className="truncate text-sm">
                            {account.phone}
                          </span>
                        </div>
                      </SidebarMenuButton>
                    </Link>
                    <SidebarMenuAction>
                      <Trash2
                        className="hover:text-error text-foreground cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          removeAccountHistory(account);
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
      </PermissionGuard>

      <SidebarGroup className="py-0">
        <Collapsible defaultOpen>
          <CollapsibleTrigger asChild className="group/collapsible">
            <SidebarGroupLabel
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-3",
                {
                  "bg-sidebar-primary": isMenuActive(
                    routes.apps.snLookup.deviceGiftCard.index.path,
                  ),
                },
              )}
            >
              <Link href={routes.apps.snLookup.deviceGiftCard.index.path}>
                <div className="text-foreground flex items-center gap-1">
                  <Gift size={16} />
                  <span className="text-sm">设备礼品卡检索</span>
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
              {deviceGiftCardCodeHistoryReverse.map((deviceGiftCardCode) => (
                <SidebarMenuItem
                  key={`deviceGiftCardCode-${deviceGiftCardCode}`}
                  className={cn("rounded-lg hover:bg-transparent", {
                    "bg-sidebar-primary":
                      isDeviceGiftCardHistoryActive(deviceGiftCardCode),
                  })}
                >
                  <Link
                    href={routes.apps.snLookup.deviceGiftCard.baseInfo.path(
                      deviceGiftCardCode,
                    )}
                    title={deviceGiftCardCode}
                  >
                    <SidebarMenuButton className="cursor-pointer rounded-lg">
                      <div
                        className={cn(
                          "text-foreground flex max-w-[170px] items-center justify-center px-1 py-0.5 text-sm",
                        )}
                      >
                        <span className="truncate text-sm">
                          {deviceGiftCardCode}
                        </span>
                      </div>
                    </SidebarMenuButton>
                  </Link>
                  <SidebarMenuAction>
                    <Trash2
                      className="hover:text-error text-foreground cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeDeviceGiftCardHistory(deviceGiftCardCode);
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
                    routes.apps.snLookup.figurineCard.index.path,
                  ),
                },
              )}
            >
              <Link href={routes.apps.snLookup.figurineCard.index.path}>
                <div className="text-foreground flex items-center gap-1">
                  <CreditCard size={16} />
                  <span className="text-sm">小塑像兑换卡检索</span>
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
              {figurineCardCodeHistoryReverse?.map((figurineCardCode) => (
                <SidebarMenuItem
                  key={`figurineCardCode-${figurineCardCode}`}
                  className={cn("rounded-lg hover:bg-transparent", {
                    "bg-sidebar-primary":
                      isFigurineCardHistoryActive(figurineCardCode),
                  })}
                >
                  <Link
                    href={routes.apps.snLookup.figurineCard.baseInfo.path(
                      figurineCardCode,
                    )}
                    title={figurineCardCode}
                  >
                    <SidebarMenuButton className="cursor-pointer rounded-lg">
                      <div
                        className={cn(
                          "text-foreground flex max-w-[170px] items-center justify-center px-1 py-0.5 text-sm",
                        )}
                      >
                        <span className="truncate text-sm">
                          {figurineCardCode}
                        </span>
                      </div>
                    </SidebarMenuButton>
                  </Link>
                  <SidebarMenuAction>
                    <Trash2
                      className="hover:text-error text-foreground cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeFigurineCardHistory(figurineCardCode);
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
