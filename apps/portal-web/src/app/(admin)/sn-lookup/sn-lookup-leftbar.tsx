"use client";

import { cn } from "@repo/ui/helpers";
import { Trash2, AlertCircle } from "@repo/ui/icons";
import { Menu, MenuItem, MenuTitle } from "@repo/ui/menu";
import Link from "next/link";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { routes } from "@/lib/route";

import { useSnLookup } from "./use-sn-lookup";

interface HistoryItemProps {
  item: string;
  path: string;
  isActive: boolean;
  onRemove: (item: string) => void;
}

// 历史记录每一项的结构样式
function HistoryItem({ item, path, isActive, onRemove }: HistoryItemProps) {
  return (
    <div className="my-2 flex items-center gap-2" key={`history-${item}`}>
      <Link href={path} title={item}>
        <div
          className={cn(
            "flex w-[160px] items-center justify-center rounded-lg border border-black px-1 py-0.5 text-sm text-black/35",
            { "text-primary border-primary": isActive },
          )}
        >
          <span className="truncate text-[14px]">{item}</span>
        </div>
      </Link>
      <Trash2
        className="hover:text-error cursor-pointer text-black/35"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onRemove(item);
        }}
        size={16}
      />
    </div>
  );
}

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
    <Menu className="mb-6">
      <MenuTitle className="font-semibold">SN 检索</MenuTitle>

      {/* SN 检索菜单 */}
      <MenuItem className="mb-0.5 pl-4">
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
      </MenuItem>

      {/* SN 历史记录 */}
      {snHistoryReverse.length > 0 && (
        <div className="pl-8">
          {snHistoryReverse.map((sn) => (
            <HistoryItem
              isActive={isSnHistoryActive(sn)}
              item={sn}
              key={`sn-${sn}`}
              onRemove={removeSnHistory}
              path={routes.apps.snLookup.sn.baseInfo.path(sn)}
            />
          ))}
        </div>
      )}

      {/* 订单号检索菜单 */}
      <MenuItem className="mb-0.5 pl-4">
        <Link
          className={cn({
            active: isMenuActive(routes.apps.snLookup.order.index.path),
          })}
          href={routes.apps.snLookup.order.index.path}
        >
          <div className="flex items-center gap-3">
            <span>订单号检索</span>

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
      </MenuItem>

      {/* 订单历史记录 */}
      {orderHistoryReverse.length > 0 && (
        <div className="pl-8">
          {orderHistoryReverse.map((order) => (
            <HistoryItem
              isActive={isOrderHistoryActive(order)}
              item={order}
              key={`order-${order}`}
              onRemove={removeOrderHistory}
              path={routes.apps.snLookup.order.snList.path(order)}
            />
          ))}
        </div>
      )}
    </Menu>
  );
}
