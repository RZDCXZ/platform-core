"use client";

import { Eye, PenLine, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { SmartTagList } from "@/components/smart-tag-list";
import { getRoleText } from "@/features/role";
import type { User } from "@/features/user";
import { useToast } from "@/hooks/use-toast";
import { permissions, routes } from "@/lib/route";

import { deleteUserById } from "./action";

const columnHelper = createColumnHelper<User>();

export const useUserColumns = () => {
  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (user: User) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除用户 <b>{user.nickname}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteUserById(user.id);
          if (response.success) {
            toaster.success("用户删除成功");
          } else {
            toaster.error(response.message || "用户删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  return [
    columnHelper.accessor("nickname", {
      header: "昵称",
      maxSize: 480,
    }),
    columnHelper.accessor("email", {
      header: "邮箱",
      maxSize: 480,
    }),
    columnHelper.accessor("roles", {
      header: "许可角色",
      size: 480,
      cell: ({ row }) => (
        <div className="relative h-full min-h-[32px] max-w-[480px] overflow-hidden">
          <div className="absolute inset-0 flex items-center">
            <SmartTagList
              tags={(row.original.roles || []).map((role) => ({
                value: role,
                label: getRoleText(role),
              }))}
              renderType="tag"
            />
          </div>
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      size: 120,
      cell: ({ row }) => {
        const actions: TableAction<User>[] = [
          {
            type: "link",
            label: "编辑",
            icon: PenLine,
            permissions: [permissions.partnerProfile.edit],
            href: routes.apps.partnerProfile.user.edit.path(row.original.id),
          },
          {
            type: "link",
            label: "查看",
            icon: Eye,
            permissions: [permissions.partnerProfile.view],
            href: routes.apps.partnerProfile.user.show.path(row.original.id),
          },
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            className: "text-error/70! hover:bg-error/5!",
            permissions: [permissions.partnerProfile.delete],
            handler: (user) => handleDelete(user),
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
