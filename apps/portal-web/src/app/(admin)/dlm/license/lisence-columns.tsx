"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { Trash2, FileSpreadsheet } from "lucide-react";

import { createColumnHelper } from "@/components/data-table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  toLicenseImportRecordStatusText,
  type LicenseImportRecord,
} from "@/features/license-import-records";

interface LicenseRecordColumnsProps {
  onDelete: (id: string) => void;
  handleDownloadLog: (log: string | undefined, createAt?: Date) => void;
  canDelete: boolean;
  canDownload: boolean;
}

const columnHelper = createColumnHelper<LicenseImportRecord>();

export const getLicenseRecordColumns = ({
  onDelete,
  handleDownloadLog,
  canDelete,
  canDownload,
}: LicenseRecordColumnsProps) => [
  columnHelper.display({
    id: "filename",
    header: "绑定表格",
    meta: {
      fixed: "left",
    },
    size: 400,
    cell: ({ row }) => (
      <div
        className="text-primary inline-flex w-fit cursor-pointer underline"
        onClick={() => window.open(row.original.input, "_blank")}
      >
        {row.original.filename}
      </div>
    ),
  }),
  columnHelper.accessor("status", {
    header: "导入状态",
    size: 96,
    cell: ({ row }) => {
      const status = row.original.status;
      const statusText = status
        ? toLicenseImportRecordStatusText(status)
        : "--";

      return <span>{statusText}</span>;
    },
  }),
  columnHelper.accessor(
    (row) =>
      row.result
        ? `成功 ${row.result.success} 条，失败 ${row.result.failed} 条`
        : "--",
    {
      id: "result",
      header: "绑定结果",
      size: 200,
    },
  ),
  columnHelper.accessor((row) => (row.createAt ? ymdhms(row.createAt) : "--"), {
    id: "createAt",
    header: "绑定时间",
    enableSorting: true,
    size: 176,
  }),
...(canDelete || canDownload ? [
  columnHelper.display({
    id: "action",
    size: 76,
    meta: {
      fixed: "right",
    },
    header: "操作",
    cell: ({ row }) => (
      <div className="inline-flex w-fit gap-3">
      {canDownload && row.original.status !== "PROCESSING" && (
          <Tooltip>
            <TooltipTrigger asChild>
              <FileSpreadsheet
                className="cursor-pointer"
                size={16}
                onClick={(event) => {
                  event.stopPropagation();
                  handleDownloadLog(row.original.log, row.original.createAt);
                }}
              />
            </TooltipTrigger>
            <TooltipContent>查看结果</TooltipContent>
          </Tooltip>
       )}
        {canDelete && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Trash2
                className="text-error/70! cursor-pointer"
                size={16}
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
              />
            </TooltipTrigger>
            <TooltipContent>删除</TooltipContent>
          </Tooltip>
        )}
      </div>
    ),
  }),
] : []),
];
