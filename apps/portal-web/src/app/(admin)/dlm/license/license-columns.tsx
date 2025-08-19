"use client";

import { ymdhms } from "@repo/ts-utils/helpers";
import { FileSpreadsheet, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import {
  toLicenseImportRecordStatusText,
  type LicenseImportRecord,
} from "@/features/license-import-records";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { downloadFile } from "@/lib/file";
import { permissions } from "@/lib/route";

import { useLicense } from "./use-license";

const columnHelper = createColumnHelper<LicenseImportRecord>();

export const useLicenseRecordColumns = () => {
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dlm.license.delete],
  });
  const { hasPermission: canDownload } = usePermission({
    requiredPermissions: [permissions.dlm.license.download],
  });
  const toaster = useToast();
  const { showDeleteLicenseRecordConfirmation } = useLicense();

  const handleDownloadLog = (data: LicenseImportRecord) => {
    const { log, createAt } = data;
    if (log) {
      // 判断是否为 URL
      const isUrl = log.startsWith("http://") || log.startsWith("https://");

      if (isUrl) {
        // 如果是 URL，从 URL 中提取文件扩展名
        const url = new URL(log);
        const pathname = url.pathname;
        const extension = pathname.split(".").pop() || "xlsx";

        let fileName = `入网许可返回日志.${extension}`;
        if (createAt) {
          const date = createAt;
          const dateStr =
            date.getFullYear() +
            "-" +
            String(date.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(date.getDate()).padStart(2, "0");
          fileName = `入网许可返回日志${dateStr}.${extension}`;
        }
        downloadFile(fileName, log);
      } else {
        // 如果不是 URL，作为文本内容下载
        let fileName = "入网许可返回日志.txt";
        if (createAt) {
          const date = createAt;
          const dateStr =
            date.getFullYear() +
            "-" +
            String(date.getMonth() + 1).padStart(2, "0") +
            "-" +
            String(date.getDate()).padStart(2, "0");
          fileName = `入网许可返回日志${dateStr}.txt`;
        }

        // 创建文本文件下载
        const blob = new Blob([log], { type: "text/plain;charset=utf-8" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
      }
    } else {
      toaster.error("暂无结果");
    }
  };

  return [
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
    columnHelper.accessor(
      (row) => (row.createAt ? ymdhms(row.createAt) : "--"),
      {
        id: "createAt",
        header: "绑定时间",
        enableSorting: true,
        size: 176,
      },
    ),
    ...(canDelete || canDownload
      ? [
          columnHelper.display({
            id: "action",
            size: 76,
            meta: {
              fixed: "right",
            },
            header: "操作",
            cell: ({ row }) => {
              const actions: TableAction<LicenseImportRecord>[] = [];
              canDownload &&
                row.original.status !== "PROCESSING" &&
                actions.push({
                  type: "button",
                  label: "查看结果",
                  icon: FileSpreadsheet,
                  handler: handleDownloadLog,
                });
              canDelete &&
                actions.push({
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  handler: showDeleteLicenseRecordConfirmation,
                });

              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
