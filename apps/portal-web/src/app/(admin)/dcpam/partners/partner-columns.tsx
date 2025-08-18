"use client";

import { Bird, Eye, Server } from "lucide-react";

import {
  createColumnHelper,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import type { Partner } from "@/features/partner";
import { routes } from "@/lib/route";

import { usePartners } from "./use-partners";

const columnHelper = createColumnHelper<Partner>();

export const usePartnerColumns = () => {
  const { showPartnerDetail } = usePartners();

  return [
    columnHelper.accessor("name", {
      header: "企业名称",
      meta: {
        fixed: "left",
      },
    }),
    columnHelper.accessor("fullName", {
      header: "企业全称",
    }),
    columnHelper.accessor("loginNsKey", {
      header: "命名空间",
    }),
    columnHelper.accessor("loginEmailDomain", {
      header: "登录邮箱域",
    }),
    columnHelper.accessor("contactName", {
      header: "企业联系人",
      size: 160,
    }),
    columnHelper.accessor("contactNum", {
      header: "联系方式",
    }),
    columnHelper.display({
      id: "actions",
      size: 104,
      meta: {
        fixed: "right",
      },
      header: "操作",
      cell: ({ row }) => {
        const actions: TableAction<Partner>[] = [
          {
            type: "link",
            label: "角色",
            icon: Bird,
            permissions: routes.apps.dcpam.partner.show.permission,
            href: routes.apps.dcpam.partner.character.view.path(
              row.original.id,
            ),
          },
          {
            type: "link",
            label: "设备系列",
            icon: Server,
            permissions: routes.apps.dcpam.partner.show.permission,
            href: routes.apps.dcpam.partner.series.view.path(row.original.id),
          },
          {
            type: "button",
            label: "详细信息",
            icon: Eye,
            handler: showPartnerDetail,
          },
        ];

        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
