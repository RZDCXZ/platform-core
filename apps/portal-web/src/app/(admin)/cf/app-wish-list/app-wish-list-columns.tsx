"use client";
import { ymdhms } from "@repo/ts-utils/time";

import { createColumnHelper } from "@/components/data-table";
import { Feedback } from "@/features/feedback/type";

const columnHelper = createColumnHelper<Feedback>();

export const useAppWishListColumns = () => {
  return [
    columnHelper.accessor("name", {
      header: "角色名称",
      size: 300,
      cell: ({ row }) => row.original.name || "--",
    }),
    columnHelper.accessor("animation", {
      header: "原型",
      size: 300,
      cell: ({ row }) => row.original.animation || "--",
    }),
    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.accessor("uid", {
      header: "用户ID",
      cell: ({ row }) => (
        <span className="font-mono">{row.original.uid}</span>
      ),
    }),
  ];
};

