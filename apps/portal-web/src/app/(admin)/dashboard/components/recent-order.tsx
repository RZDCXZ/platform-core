"use client";

import { useMemo } from "react";

import { currencyHelper, formatted } from "@repo/ts-utils/helpers";
import { Button } from "@repo/ui/button";
import { Card, CardBody } from "@repo/ui/cards";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/helpers";
import { Download, Eye, Trash } from "@repo/ui/icons";
import { maskClassesFn } from "@repo/ui/mask";
import { Table, TableBody, TableHead, TableRow } from "@repo/ui/table";
import Image from "next/image";

import type { IEcommerceDashboardOrder } from "@/app/(admin)/dashboard/ecommerce-types";
import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";

function OrderRow({ order }: { order: IEcommerceDashboardOrder }) {
  const { orderTableSelected, onOrderTableSelection } = useEcommerceDashboard();
  const checked = useMemo(
    () => orderTableSelected.includes(order.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- We only want to re-compute the checked state when orderTableSelected changes
    [orderTableSelected],
  );

  return (
    <TableRow
      className="cursor-pointer"
      onClick={() => {
        onOrderTableSelection(order.id);
      }}
    >
      <Checkbox
        aria-label="checked-order"
        checked={checked}
        id={`checked-order-${order.id}`}
        // onChange={() => {}}
        size="xs"
      />

      <div className="flex items-center space-x-3 truncate">
        <Image
          alt="order image"
          className={cn(
            "size-8 bg-base-content/10",
            maskClassesFn({ variant: "squircle" }),
          )}
          height={32}
          src={order.image}
          width={32}
        />

        <p className="line-clamp-2 font-medium">{order.name}</p>
      </div>

      <div>
        <div className="font-medium">
          {currencyHelper.sign}
          {order.amount}
        </div>
      </div>
      <div className="text-nowrap text-xs">{formatted(order.date)}</div>
      <div>
        <StatusWidget status={order.status} />
      </div>
      <div className="flex items-center">
        <Button
          aria-label="Show product"
          color="ghost"
          shape="square"
          size="sm"
        >
          <Eye className="text-base-content/70" size={20} />
        </Button>
        <Button
          aria-label="Delete product"
          className="text-error/70 hover:bg-error/20"
          color="ghost"
          shape="square"
          size="sm"
        >
          <Trash size={20} />
        </Button>
      </div>
    </TableRow>
  );
}

function StatusWidget({
  status,
}: {
  status: IEcommerceDashboardOrder["status"];
}) {
  if (status === "delivered") {
    return (
      <div className="inline rounded-badge border border-success/50 bg-success/5 px-3 py-1 text-xs font-medium text-success">
        Delivered
      </div>
    );
  } else if (status === "cancelled") {
    return (
      <div className="inline rounded-badge border border-error/50 bg-error/5 px-3 py-1 text-xs font-medium text-error">
        Cancelled
      </div>
    );
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 模板遗留问题，暂时忽略
  } else if (status === "on_going") {
    return (
      <div className="inline rounded-badge border border-info/50 bg-info/5 px-3 py-1 text-xs font-medium text-info">
        On Going
      </div>
    );
  }
  return (
    <div className="inline rounded-badge border-base-content/70 bg-base-content/10 px-2 py-1 text-base-content">
      {status}
    </div>
  );
}

function DashboardRecentOrder() {
  const { orders, orderTableSelectionState, onOrderTableAllSelection } =
    useEcommerceDashboard();

  return (
    <Card className="bg-base-100">
      <CardBody>
        <div className="flex items-center justify-between">
          <span className="font-medium">Recent Orders</span>
          <Button
            className="bg-base-content/5"
            color="ghost"
            size="sm"
            startIcon={<Download size={16} />}
          >
            Report
          </Button>
        </div>
        <div className="overflow-auto">
          <Table className="rounded-box">
            <TableHead>
              <Checkbox
                aria-label="checked-all-order"
                checked={orderTableSelectionState === "all"}
                indeterminate={orderTableSelectionState === "indeterminate"}
                onChange={() => {
                  onOrderTableAllSelection();
                }}
                size="xs"
              />

              <span className="text-sm font-medium text-base-content/80">
                Product
              </span>
              <span className="text-sm font-medium text-base-content/80">
                Price
              </span>
              <span className="text-sm font-medium text-base-content/80">
                Date
              </span>
              <span className="text-sm font-medium text-base-content/80">
                Status
              </span>
              <span className="text-sm font-medium text-base-content/80">
                Action
              </span>
            </TableHead>

            <TableBody>
              {orders.map((order, index) => (
                <OrderRow key={`${index + 1}`} order={order} />
              ))}
            </TableBody>
          </Table>
        </div>
      </CardBody>
    </Card>
  );
}

export { DashboardRecentOrder };
