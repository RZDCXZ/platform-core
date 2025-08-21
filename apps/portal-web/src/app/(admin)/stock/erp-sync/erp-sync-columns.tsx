"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Trash2 } from "lucide-react";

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
import { downloadFile } from "@/lib/file";
import { permissions } from "@/lib/route";

import { useErpSync } from "./use-erp-sync";

const columnHelper = createColumnHelper<ERPSyncRecord>();

export const useErpSyncColumns = () => {
  const { showDeleteErpSyncRecordConfirmation } = useErpSync();

  return [
    columnHelper.display({
      id: "inputFile",
      header: "同步表格",
      meta: {
        fixed: "left",
      },
      cell: ({ row }) => (
        <div
          className="text-primary inline-flex w-fit cursor-pointer underline"
          onClick={() =>
            downloadFile(row.original.filename, row.original.input)
          }
        >
          {row.original.filename}
        </div>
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
      size: 88,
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
        size: 200,
      },
    ),
    columnHelper.accessor(
      (row) => (row.createAt ? ymdhms(row.createAt) : "--"),
      {
        id: "createAt",
        header: "同步时间",
        enableSorting: true,
        size: 176,
      },
    ),
    columnHelper.accessor("log", {
      header: "日志",
      size: 88,
      cell: ({ row }) => {
        const log = row.original.log;
        return (
          <>
            {log ? (
              <span
                className="text-primary inline-flex w-fit cursor-pointer underline"
                onClick={() => {
                  if (log) {
                    void downloadFile("日志", log);
                  }
                }}
              >
                点击下载
              </span>
            ) : (
              <span>--</span>
            )}
          </>
        );
      },
    }),
    columnHelper.display({
      id: "action",
      size: 64,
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
