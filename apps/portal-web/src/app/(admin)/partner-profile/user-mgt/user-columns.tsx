"use client";

import { Eye, PenLine, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { SmartTagList } from "@/components/smart-tag-list";
import { getRoleText } from "@/features/role";
import type { User } from "@/features/user";
import { permissions, routes } from "@/lib/route";

import { usePartnerProfile } from "./use-partner-profile";

const columnHelper = createColumnHelper<User>();

export const useUserColumns = () => {
  const { showDeleteUserConfirmation } = usePartnerProfile();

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
      maxSize: 480,
      cell: ({ row }) => (
        <div className="py-4">
          <SmartTagList
            tags={(row.original.roles || []).map((role) => ({
              value: role,
              label: getRoleText(role),
            }))}
            renderType="tag"
            className="w-full"
            preferredWidth={480}
          />
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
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
            className: "text-error/70! hover:bg-error/20!",
            permissions: [permissions.partnerProfile.delete],
            handler: (user) => showDeleteUserConfirmation(user.id),
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
