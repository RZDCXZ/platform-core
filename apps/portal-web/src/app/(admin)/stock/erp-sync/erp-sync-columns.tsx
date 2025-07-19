"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Trash2 } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  type SyncStatus,
  toERPSyncRecordSourceText,
  toERPSyncRecordStatusText,
  type ERPSyncRecord,
} from "@/features/erp-sync";
import { downloadFile } from "@/lib/file";
import { permissions } from "@/lib/route";

interface ErpSyncRecordColumnsProps {
  onDelete: (id: string) => void;
}

const columnHelper = createColumnHelper<ERPSyncRecord>();

export const getErpSyncRecordColumns = ({
  onDelete,
}: ErpSyncRecordColumnsProps) => [
  columnHelper.display({
    id: "inputFile",
    header: "同步表格",
    cell: ({ row }) => (
      <div
        className="text-primary inline-flex w-fit cursor-pointer underline"
        onClick={() => downloadFile(row.original.filename, row.original.input)}
      >
        {row.original.filename}
      </div>
    ),
  }),
  columnHelper.accessor((row) => toERPSyncRecordSourceText(row.source) || "", {
    id: "source",
    header: "同步来源",
  }),
  columnHelper.accessor("status", {
    header: "导入状态",
    cell: ({ row }) => {
      const status = row.original.status;
      const statusText = status ? toERPSyncRecordStatusText(status) : "";

      const getBadgeClassName = (statusValue: SyncStatus | undefined) => {
        switch (statusValue) {
          case "PENDING":
          case "SYNCING":
            return "text-primary bg-primary/10 border-primary/20";
          case "SUCCESS":
            return "text-success bg-success/10 border-success/20";
          case "FAILED":
            return "text-error bg-error/10 border-error/20";
          default:
            return "text-primary bg-primary/10 border-primary/20";
        }
      };

      return (
        <div className="flex flex-wrap gap-3">
          <Badge
            className={`rounded-lg border-none px-3 py-1 ${getBadgeClassName(status)}`}
            key={status}
          >
            {statusText}
          </Badge>
        </div>
      );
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
  columnHelper.accessor((row) => (row.createAt ? ymdhms(row.createAt) : "--"), {
    id: "createAt",
    header: "同步时间",
    enableSorting: true,
  }),
  columnHelper.accessor("log", {
    header: "日志",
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
    header: "操作",
    cell: ({ row }) => (
      <div className="inline-flex w-fit">
        <PermissionGuard requiredPermissions={[permissions.erpSync.delete]}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Dummy delete erp-sync"
                className="text-error/70! hover:bg-error/20!"
                variant="ghost"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
                size="sm"
              >
                <Trash2 size={12} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>删除</TooltipContent>
          </Tooltip>
        </PermissionGuard>
      </div>
    ),
  }),
];
