"use client";

import { currencyHelper, formatted } from "@repo/ts-utils/helpers";
import { Checkbox } from "@repo/ui/checkbox";
import { cn } from "@repo/ui/helpers";
import { Download, Eye, Trash } from "@repo/ui/icons";
import { maskClassesFn } from "@repo/ui/mask";
import Image from "next/image";
import { useMemo } from "react";

import type { IEcommerceDashboardOrder } from "@/app/(admin)/dashboard/ecommerce-types";
import { useEcommerceDashboard } from "@/app/(admin)/dashboard/use-ecommerce-dashboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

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
      <TableCell>
        <Checkbox
          aria-label="checked-order"
          checked={checked}
          id={`checked-order-${order.id}`}
          // onChange={() => {}}
          size="xs"
        />
      </TableCell>

      <TableCell>
        <div className="flex items-center space-x-3 truncate">
          <Image
            alt="order image"
            className={cn(
              "bg-base-content/10 size-8",
              maskClassesFn({ variant: "squircle" }),
            )}
            height={32}
            src={order.image}
            width={32}
          />

          <p className="line-clamp-2 font-medium">{order.name}</p>
        </div>
      </TableCell>
      <TableCell>
        <div>
          <div className="font-medium">
            {currencyHelper.sign}
            {order.amount}
          </div>
        </div>
      </TableCell>
      <TableCell>
        <div className="text-nowrap text-xs">{formatted(order.date)}</div>
      </TableCell>
      <TableCell>
        <StatusWidget status={order.status} />
      </TableCell>
      <TableCell>
        {" "}
        <div className="flex items-center">
          <Button aria-label="Show product" color="ghost" size="sm">
            <Eye className="text-base-content/70" size={20} />
          </Button>
          <Button
            aria-label="Delete product"
            className="text-error/70 hover:bg-error/20"
            color="ghost"
            size="sm"
          >
            <Trash size={20} />
          </Button>
        </div>
      </TableCell>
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
      <div className="rounded-badge border-success/50 bg-success/5 text-success inline border px-3 py-1 text-xs font-medium">
        Delivered
      </div>
    );
  } else if (status === "cancelled") {
    return (
      <div className="rounded-badge border-error/50 bg-error/5 text-error inline border px-3 py-1 text-xs font-medium">
        Cancelled
      </div>
    );
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 模板遗留问题，暂时忽略
  } else if (status === "on_going") {
    return (
      <div className="rounded-badge border-info/50 bg-info/5 text-info inline border px-3 py-1 text-xs font-medium">
        On Going
      </div>
    );
  }
  return (
    <div className="rounded-badge border-base-content/70 bg-base-content/10 text-base-content inline px-2 py-1">
      {status}
    </div>
  );
}

function DashboardRecentOrder() {
  const { orders, orderTableSelectionState, onOrderTableAllSelection } =
    useEcommerceDashboard();

  return (
    <Card className="bg-base-100">
      <CardContent>
        <div className="flex items-center justify-between">
          <span className="font-medium">Recent Orders</span>
          <Button className="bg-base-content/5" color="ghost" size="sm">
            <Download size={16} />
            Report
          </Button>
        </div>
        <div className="overflow-auto">
          <Table className="rounded-box">
            <TableHeader>
              <TableRow>
                <TableHead>
                  {" "}
                  <Checkbox
                    aria-label="checked-all-order"
                    checked={orderTableSelectionState === "all"}
                    indeterminate={orderTableSelectionState === "indeterminate"}
                    onChange={() => {
                      onOrderTableAllSelection();
                    }}
                    size="xs"
                  />
                </TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orders.map((order, index) => (
                <OrderRow key={`${index + 1}`} order={order} />
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

export { DashboardRecentOrder };
