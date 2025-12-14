"use client";

import { PenLine, RefreshCcw, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import TextTruncate from "@/components/text-truncate/text-truncate";
import dayjs from "@/dayjs-config";
import {
  ResourcePolicy,
  toResourcePolicyResourceTypeText,
} from "@/features/resource-policy";
import { useToast } from "@/hooks/use-toast";

import { deleteResourcePolicyAction, syncResourcePolicyAction } from "./action";
import { useResourcePolicy } from "./use-resource-policy";

const columnHelper = createColumnHelper<ResourcePolicy>();

export const useResourcePolicyColumns = () => {
  const { setShowEditModal, canDelete, canEdit, canSync, setCurrentPolicy } =
    useResourcePolicy();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (id: string, displayName: string) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除 <b>{displayName}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteResourcePolicyAction(id);
          if (response.success) {
            toaster.success("资源策略删除成功");
          } else {
            toaster.error(response.message || "资源策略删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const handleSync = async (resourcePolicy: ResourcePolicy) => {
    try {
      const displayName = String(
        resourcePolicy?.character?.name ||
          resourcePolicy?.deviceSeries?.seriesName ||
          resourcePolicy?.product?.name ||
          resourcePolicy?.reseller?.name ||
          resourcePolicy?.deviceSeller?.sellerName ||
          resourcePolicy?.deviceMfr?.mfrName ||
          resourcePolicy?.deviceGenRecord?.mfrWeek ||
          "--",
      );
      await confirm({
        title: "确认同步",
        description: (
          <div>
            您即将同步资源策略 <b>{displayName}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const res = await syncResourcePolicyAction(resourcePolicy.id);
          if (res?.success) {
            toaster.success("同步成功");
          } else {
            toaster.error(res.message || "同步失败");
          }
        },
      });
    } catch {
      toaster.error("同步失败，请重试");
    }
  };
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
          deviceGenRecord,
        } = row.original;
        const resourceName = String(
          character?.name ||
            deviceSeries?.seriesName ||
            product?.name ||
            reseller?.name ||
            deviceSeller?.sellerName ||
            deviceMfr?.mfrName ||
            deviceGenRecord?.mfrWeek ||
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
                  handler: (policy) => {
                    setCurrentPolicy(policy);
                    setShowEditModal(true);
                  },
                });
              canSync &&
                actions.push({
                  type: "button",
                  label: "同步",
                  icon: RefreshCcw,
                  handler: () => {
                    handleSync(row.original);
                  },
                });
              canDelete &&
                actions.push({
                  type: "button",
                  label: "删除",
                  icon: Trash2,
                  handler: () => {
                    handleDelete(row.original.id, row.original.displayName);
                  },
                  className: "text-error/70! hover:bg-error/5!",
                });
              return <TableActions actions={actions} data={row.original} />;
            },
          }),
        ]
      : []),
  ];
};
