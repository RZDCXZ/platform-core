"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { FileSpreadsheet } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { DgcGenRecord } from "@/features/dgc-gen-record";

const columnHelper = createColumnHelper<DgcGenRecord>();

export const useDgcGenRecordColumns = () => {
  return [
    columnHelper.accessor("campaign.name", {
      maxSize: 480,
      header: "促销名",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor((row) => row.quantity, {
      id: "quantity",
      header: "创建数量",
    }),
    columnHelper.accessor("createAt", {
      header: "创建时间",
      enableSorting: true,
      cell: ({ row }) =>
        row.original?.createAt ? ymdhms(row.original.createAt) : "--",
    }),
    columnHelper.display({
      id: "actions",
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<DgcGenRecord>[] = [
          {
            type: "button",
            label: "查看结果",
            icon: FileSpreadsheet,
            handler: () => {},
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
