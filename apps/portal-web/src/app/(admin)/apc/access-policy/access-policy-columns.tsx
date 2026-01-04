"use client";

import { Eye, PenLine, RefreshCcw, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import TextTruncate from "@/components/text-truncate/text-truncate";
import dayjs from "@/dayjs-config";
import {
  AccessPolicy,
  toScopeLevelText,
  toResourceTypeText,
  getScopeDisplay,
  getResourceDisplay,
} from "@/features/access-policy";
import { useToast } from "@/hooks/use-toast";

import { deleteAccessPolicyAction, syncAccessPolicyAction } from "./action";
import { useAccessPolicy } from "./use-access-policy";

const columnHelper = createColumnHelper<AccessPolicy>();

export const useAccessPolicyColumns = () => {
  const {
    setSelectedPolicy,
    handleEditAccessPolicy,
    canDelete,
    canEdit,
    canSync,
  } = useAccessPolicy();
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (id: string, displayName: string) => {
    try {
      await confirm({
        title: "确认删除",
        description: `您即将删除 ${displayName}。您确定要继续吗？`,
        onConfirm: async () => {
          const response = await deleteAccessPolicyAction(id);
          if (response.success) {
            toaster.success("访问策略删除成功");
          } else {
            toaster.error(response.message || "访问策略删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const handleSync = async (accessPolicy: AccessPolicy) => {
    try {
      const displayName =
        accessPolicy?.resource ||
        accessPolicy?.virtualDevice?.name ||
        accessPolicy?.deviceSeries?.seriesName ||
        accessPolicy?.scopeCharacter?.name ||
        "--";
      await confirm({
        title: "确认同步",
        description: (
          <div>
            您即将同步访问策略 <b>{displayName}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const res = await syncAccessPolicyAction(accessPolicy.id);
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
    columnHelper.accessor("scopeLevel", {
      header: "范围类型",
      cell: ({ getValue }) => toScopeLevelText(getValue()),
    }),
    columnHelper.display({
      id: "scope",
      header: "范围",
      maxSize: 480,
      cell: ({ row }) => {
        const { name, idText } = getScopeDisplay(row.original);
        return (
          <div className="flex flex-col">
            <TextTruncate text={name} lines={1} />
            <TextTruncate
              text={idText}
              lines={1}
              className="text-foreground/40 font-mono text-xs"
            />
          </div>
        );
      },
    }),
    columnHelper.accessor("resourceType", {
      header: "资源类型",
      cell: ({ getValue }) => toResourceTypeText(getValue()),
    }),
    columnHelper.display({
      id: "resource",
      header: "资源",
      maxSize: 480,
      cell: ({ row }) => {
        const { name, idText } = getResourceDisplay(row.original);
        return (
          <div className="flex flex-col">
            <TextTruncate text={name} lines={1} />
            <TextTruncate
              text={idText}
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
    columnHelper.display({
      id: "actions",
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<AccessPolicy>[] = [];

        actions.push({
          type: "button",
          label: "查看",
          icon: Eye,
          handler: () => {
            setSelectedPolicy(row.original);
          },
        });

        canEdit &&
          actions.push({
            type: "button",
            label: "编辑",
            icon: PenLine,
            handler: handleEditAccessPolicy,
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
  ];
};
