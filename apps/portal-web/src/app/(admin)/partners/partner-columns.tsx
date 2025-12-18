"use client";

import { Eye, PenLine, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import type { Partner } from "@/features/partner";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { deletePartnerById } from "./action";

const columnHelper = createColumnHelper<Partner>();

export const usePartnerColumns = () => {
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (partner: Partner) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除合作伙伴 <b>{partner.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deletePartnerById(partner.id);
          if (response.success) {
            toaster.success("合作伙伴删除成功");
          } else {
            toaster.error(response.message || "合作伙伴删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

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
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<Partner>[] = [
          {
            type: "link",
            label: "编辑",
            icon: PenLine,
            permissions: [permissions.partner.partners.edit],
            href: routes.apps.partner.edit.path(row.original.id),
          },
          {
            type: "link",
            label: "查看",
            icon: Eye,
            permissions: [permissions.partner.partners.view],
            href: routes.apps.partner.show.path(row.original.id),
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            permissions: [permissions.partner.partners.delete],
            handler: () => {
              handleDelete(row.original);
            },
            className: "text-error/70! hover:bg-error/5!",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
