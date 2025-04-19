"use client";

import type { BatchModalColumn } from "@/components/batch-action-modal";

import type { OrderData } from "./use-order-sync-drawer";

// 定义列配置
export const columns: BatchModalColumn<OrderData>[] = [
  {
    accessorKey: "salesOrderNo",
    header: "订单号",
  },
  {
    id: "orderStatus",
    header: "状态-同步订单号",
    isStatusColumn: true,
  },
  {
    id: "salesStatus",
    header: "状态-修改销售状态",
    isStatusColumn: true,
  },
  {
    id: "stockStatus",
    header: "状态-修改库存状态",
    isStatusColumn: true,
  },
  {
    accessorKey: "actionTime",
    header: "操作时间",
  },
];
