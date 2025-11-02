"use client";

import { PenLine, RefreshCcw, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import TextTruncate from "@/components/text-truncate/text-truncate";
import dayjs from "@/dayjs-config";
import {
  ResourcePolicy,
  toResourcePolicyResourceTypeText,
} from "@/features/resource-policy";

import { useResourcePolicy } from "./use-resource-policy";

const columnHelper = createColumnHelper<ResourcePolicy>();

export const useResourcePolicyColumns = () => {
  const {
    handleDeleteResourcePolicy,
    handleEditResourcePolicy,
    canDelete,
    canEdit,
    canSync,
    setShowSyncDialog,
    setCurrentPolicy,
  } = useResourcePolicy();
  return [
    columnHelper.accessor("partner", {
      id: "partner",
      header: "合作伙伴",
      maxSize: 480,
      cell: ({ row }) => {
        const partner = row.original.partner;
        const partnerName = partner?.name || "--";
        const partnerId = partner?.id ? `(${partner.id})` : "--";

        return (
          <div className="flex flex-col">
            <TextTruncate text={partnerName} lines={1} />
            <TextTruncate
              text={partnerId}
              lines={1}
              className="text-foreground/40 font-mono text-xs"
            />
          </div>
        );
      },
    }),
    columnHelper.accessor("resourceType", {
      header: "资源类型",
      cell: ({ getValue }) => toResourcePolicyResourceTypeText(getValue()),
    }),
    columnHelper.display({
      id: "resource",
      header: "资源",
      maxSize: 480,
      cell: ({ row }) => {
        const {
          resource,
          character,
          deviceSeries,
          product,
          reseller,
          deviceSeller,
          deviceMfr,
        } = row.original;
        const resourceName = String(
          character?.name ||
            deviceSeries?.seriesName ||
            product?.name ||
            reseller?.name ||
            deviceSeller?.sellerName ||
            deviceMfr?.mfrName ||
            "--",
        );
        const resourceId = resource ? `(${resource})` : "--";
        return (
          <div className="flex flex-col">
            <TextTruncate text={resourceName} lines={1} />
            <TextTruncate
              text={resourceId}
              lines={1}
              className="text-foreground/40 font-mono text-xs"
            />
          </div>
        );
      },
    }),
    columnHelper.accessor("updateAt", {
      header: "更新时间",
      enableSorting: true,
      cell: ({ getValue }) => {
        const date = getValue();
        return date ? dayjs(date).format("YYYY-MM-DD HH:mm:ss") : "--";
      },
    }),
    columnHelper.accessor("displayOrder", {
      header: "展示顺序",
      enableSorting: true,
    }),
    ...(canDelete || canEdit || canSync
      ? [
          columnHelper.display({
            id: "actions",
            meta: {
              fixed: "right",
            },
            header: "操作",
            cell: ({ row }) => {
              const actions: TableAction<ResourcePolicy>[] = [];
              canEdit &&
                actions.push({
                  type: "button",
                  label: "编辑",
                  icon: PenLine,
                  handler: handleEditResourcePolicy,
                });
              canSync &&
                actions.push({
                  type: "button",
                  label: "同步",
                  icon: RefreshCcw,
                  handler: () => {
                    setCurrentPolicy(row.original);
                    setShowSyncDialog(true);
                  },
                });
              canDelete &&
                actions.push({
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  handler: () => {
                    handleDeleteResourcePolicy(
                      row.original.id,
                      row.original.displayName,
                    );
                  },
                  className: "text-error hover:text-error",
                });
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
