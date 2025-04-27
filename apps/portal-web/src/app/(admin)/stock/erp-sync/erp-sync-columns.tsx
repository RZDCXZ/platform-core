"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { PermissionGuard } from "@/components/permission-guard";
import {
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
}: ErpSyncRecordColumnsProps) => {
  return [
    columnHelper.display({
      id: "inputFile",
      header: "同步表格",
      cell: ({ row }) => (
        <span
          className="cursor-pointer text-[#2962FF]"
          onClick={() =>
            downloadFile(row.original.filename, row.original.input)
          }
        >
          {row.original.filename}
        </span>
      ),
    }),
    columnHelper.accessor(
      (row) => toERPSyncRecordSourceText(row.source) || "",
      {
        id: "source",
        header: "同步来源",
      },
    ),
    columnHelper.accessor(
      (row) => (row.status && toERPSyncRecordStatusText(row.status)) || "",
      {
        id: "status",
        header: "导入状态",
      },
    ),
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
        const textColor = log ? "text-[#2962FF]" : "";
        return (
          <span
            className={`cursor-pointer ${textColor}`}
            onClick={() => {
              if (log) {
                void downloadFile("日志", log);
              }
            }}
          >
            {log ? "点击下载" : "--"}
          </span>
        );
      },
    }),
    columnHelper.display({
      id: "action",
      header: "操作",
      cell: ({ row }) => (
        <div className="inline-flex w-fit">
          <PermissionGuard requiredPermissions={[permissions.erpSync.delete]}>
            <Button
              aria-label="Dummy delete reseller"
              className="!text-error/70 hover:!bg-error/20"
              color="ghost"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(row.original.id);
              }}
              shape="square"
              size="sm"
            >
              <Trash size={16} />
            </Button>
          </PermissionGuard>
        </div>
      ),
    }),
  ];
};
