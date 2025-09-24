"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { Trash2 } from "lucide-react";
import Link from "next/link";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import {
  toERPSyncRecordSourceText,
  toERPSyncRecordStatusText,
  type ERPSyncRecord,
} from "@/features/erp-sync";
import { getDownloadUrl } from "@/lib/file";
import { permissions } from "@/lib/route";

import { useErpSync } from "./use-erp-sync";

const columnHelper = createColumnHelper<ERPSyncRecord>();

export const useErpSyncColumns = () => {
  const { showDeleteErpSyncRecordConfirmation } = useErpSync();

  return [
    columnHelper.display({
      id: "inputFile",
      header: "同步表格",
      maxSize: 480,
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <Link
          href={getDownloadUrl(row.original.input, row.original.filename)}
          className="text-primary hover:text-primary/80 w-fit max-w-full cursor-pointer overflow-hidden text-ellipsis underline"
          title={row.original.filename}
          target="_blank"
          rel="noopener noreferrer"
        >
          {row.original.filename}
        </Link>
      ),
    }),
    columnHelper.accessor(
      (row) => toERPSyncRecordSourceText(row.source) || "",
      {
        id: "source",
        header: "同步来源",
      },
    ),
    columnHelper.accessor("status", {
      header: "导入状态",
      cell: ({ row }) => {
        const status = row.original.status;
        const statusText = status ? toERPSyncRecordStatusText(status) : "";

        return <span>{statusText}</span>;
      },
    }),
    columnHelper.accessor(
      (row) =>
        row.result
          ? `成功: ${row.result.success}, 失败: ${row.result.failed}`
          : "--",
      {
        id: "result",
        header: "同步结果",
      },
    ),
    columnHelper.accessor(
      (row) => (row.createAt ? ymdhms(row.createAt) : "--"),
      {
        id: "createAt",
        header: "同步时间",
        enableSorting: true,
      },
    ),
    columnHelper.accessor("log", {
      header: "日志",
      cell: ({ row }) => {
        const log = row.original.log;
        return (
          <>
            {log ? (
              <Link
                href={getDownloadUrl(log, "日志.txt")}
                className="text-primary hover:text-primary/80 inline-flex w-fit cursor-pointer underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                点击下载
              </Link>
            ) : (
              <span>--</span>
            )}
          </>
        );
      },
    }),
    columnHelper.display({
      id: "action",
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<ERPSyncRecord>[] = [
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            handler: () => showDeleteErpSyncRecordConfirmation(row.original.id),
            permissions: [permissions.erpSync.delete],
            className: "text-error/70! hover:bg-error/5!",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
