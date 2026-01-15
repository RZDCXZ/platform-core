"use client";

import { ymdhms } from "@repo/ts-utils/time";
import { FileSpreadsheet, Trash2 } from "lucide-react";
import Link from "next/link";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import dayjs from "@/dayjs-config";
import {
  toLicenseImportRecordStatusText,
  type LicenseImportRecord,
} from "@/features/license-import-records";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { getDownloadUrl } from "@/lib/file";
import { permissions } from "@/lib/route";

import { deleteLicenseImportRecordById } from "./action";
import { SubmittedCell } from "./submitted-cell";

const columnHelper = createColumnHelper<LicenseImportRecord>();

export const useLicenseRecordColumns = () => {
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (record: LicenseImportRecord) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除入网许可导入任务 <b>{record?.filename}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteLicenseImportRecordById(record.id);
          if (response.success) {
            toaster.success("入网许可记录删除成功");
          } else {
            toaster.error(response.message || "入网许可记录删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.dlm.license.delete],
  });
  const { hasPermission: canDownload } = usePermission({
    requiredPermissions: [permissions.dlm.license.download],
  });

  const getLicenseDownloadUrl = (data: LicenseImportRecord) => {
    const { log, createAt } = data;
    if (!log) return null;

    const dateStr = createAt ? dayjs(createAt).format("YYYY-MM-DD") : "";
    const fileName = `入网许可返回日志${dateStr}`;

    return getDownloadUrl(log, fileName);
  };

  return [
    columnHelper.display({
      id: "filename",
      header: "绑定表格",
      meta: {
        fixed: "left",
      },
      maxSize: 480,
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
    columnHelper.accessor("status", {
      header: "导入状态",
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
      },
    ),
    columnHelper.accessor(
      (row) => (row.createAt ? ymdhms(row.createAt) : "--"),
      {
        id: "createAt",
        header: "绑定时间",
        enableSorting: true,
      },
    ),
    columnHelper.display({
      id: "submitted",
      header: "已提交",
      maxSize: 100,
      cell: ({ row, table }) => (
        <SubmittedCell
          recordId={row.original.id}
          submitted={row.original.submitted ?? false}
          rowIndex={row.index}
          table={table}
          updateField={({ columnId, value }) => {
            table.options.meta?.updateData(row.index, columnId, value);
          }}
        />
      ),
    }),
    ...(canDelete || canDownload
      ? [
          columnHelper.display({
            id: "action",
            meta: {
              fixed: "right",
            },
            header: "操作",
            cell: ({ row }) => {
              const actions: TableAction<LicenseImportRecord>[] = [];

              if (canDownload && row.original.status !== "PROCESSING") {
                const downloadUrl = getLicenseDownloadUrl(row.original);
                if (downloadUrl) {
                  actions.push({
                    type: "link",
                    label: "查看结果",
                    icon: FileSpreadsheet,
                    href: downloadUrl,
                  });
                }
              }

              canDelete &&
                actions.push({
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  className: "text-error/70! hover:bg-error/5!",
                  handler: handleDelete,
                });

              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
