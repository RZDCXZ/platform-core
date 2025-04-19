"use client";

import { cn } from "@repo/ui/helpers";
import { Trash2, AlertCircle } from "@repo/ui/icons";
import { Menu, MenuItem, MenuTitle } from "@repo/ui/menu";
import { Tooltip } from "@repo/ui/tooltip";
import Link from "next/link";

import { routes } from "@/lib/routes";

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
    <div className="flex items-center my-2 gap-2" key={`history-${item}`}>
      <Link href={path} title={item}>
        <div
          className={cn(
            "w-[160px] px-1 py-0.5 text-sm border text-black/35 border-black rounded-lg flex items-center justify-center",
            { "text-primary border-primary": isActive },
          )}
        >
          <span className="text-[14px] truncate">{item}</span>
        </div>
      </Link>
      <Trash2
        className="cursor-pointer text-black/35 hover:text-error"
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
            <Tooltip className="secondary" message="历史记录为本地记录">
              <AlertCircle size={20} />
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
            <Tooltip className="secondary" message="历史记录为本地记录">
              <AlertCircle size={20} />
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
