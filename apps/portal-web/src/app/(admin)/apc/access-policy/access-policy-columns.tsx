"use client";

import { Eye, PenLine, RefreshCcw, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import TextTruncate from "@/components/text-truncate/text-truncate";
import dayjs from "@/dayjs-config";
import {
  AccessPolicy,
  toScopeLevelText,
  toResourceTypeText,
  getScopeDisplay,
  getResourceDisplay,
} from "@/features/access-policy";

import { useAccessPolicy } from "./use-access-policy";

const columnHelper = createColumnHelper<AccessPolicy>();

export const useAccessPolicyColumns = () => {
  const {
    setSelectedPolicy,
    handleDeleteAccessPolicy,
    handleEditAccessPolicy,
    setShowSyncDialog,
    setCurrentPolicy,
    canDelete,
    canEdit,
    canSync,
  } = useAccessPolicy();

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
              handleDeleteAccessPolicy(
                row.original.id,
                row.original.displayName,
              );
            },
            className: "text-error hover:text-error",
          });

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
