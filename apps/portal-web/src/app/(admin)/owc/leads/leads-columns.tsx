"use client";

import { ymdhms } from "@repo/ts-utils/time";

import { createColumnHelper } from "@/components/data-table";
import type { Leads } from "@/features/website-content";

const columnHelper = createColumnHelper<Leads>();

export const useLeadsColumns = () => [
  columnHelper.accessor("email", {
    header: "订阅邮箱",
    size: 200,
    meta: {
      fixed: "left",
    },
    cell: ({ getValue }) => getValue() || "--",
  }),
  columnHelper.accessor("createAt", {
    header: "订阅时间",
    enableSorting: true,
    size: 176,
    cell: ({ getValue }) => {
      const value = getValue();
      return value ? ymdhms(value) : "--";
    },
  }),
];
