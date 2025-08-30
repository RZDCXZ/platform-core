"use client";

import { Eye, PenLine, Trash2 } from "lucide-react";

import { createColumnHelper, TableAction, TableActions } from "@/components/data-table";
import type { Partner } from "@/features/partner";
import { permissions, routes } from "@/lib/route";

import { usePartners } from "./use-partners";

const columnHelper = createColumnHelper<Partner>();

export const usePartnerColumns = () => {
  const { showDeletePartnerConfirmation } = usePartners();

  return [
    columnHelper.accessor("name", {
      header: "名称",
      maxSize: 480,
    }),
    columnHelper.accessor("loginNsKey", {
      header: "登录命名空间",
      maxSize: 480,
    }),
    columnHelper.accessor("loginEmailDomain", {
      header: "登录邮箱域",
      maxSize: 480,
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<Partner>[] = [
          {
            type: "link",
            label: "编辑",
            icon: PenLine,
            permissions: [permissions.partner.edit],
            href: routes.apps.partner.edit.path(row.original.id)
          },
          {
            type: "link",
            label: "查看",
            icon: Eye,
            permissions: [permissions.partner.view],
            href: routes.apps.partner.show.path(row.original.id)
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            permissions: [permissions.partner.delete],
            handler: () => {
              showDeletePartnerConfirmation(row.original.id);
            },
            className: "text-error hover:text-error",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
