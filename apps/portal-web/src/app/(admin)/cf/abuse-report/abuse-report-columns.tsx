"use client";
import { ymdhms } from "@repo/ts-utils/time";

import { createColumnHelper } from "@/components/data-table";
import { Feedback } from "@/features/feedback/type";

const columnHelper = createColumnHelper<Feedback>();

export const useAbuseReportColumns = () => {
  return [
    columnHelper.accessor("content", {
      header: "报告内容",
      size: 600,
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

