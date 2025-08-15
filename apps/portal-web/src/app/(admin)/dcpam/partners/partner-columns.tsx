"use client";

import { Bird, Eye, Server } from "lucide-react";
import Link from "next/link";

import { createColumnHelper } from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Partner } from "@/features/partner";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<Partner>();
export const partnerColumns = (
  {
    onShowDetail,
  }: {
    onShowDetail: (partner: Partner) => void;
  }
) => [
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
    cell: ({ row }) => (
      <PartnerTableAction
        id={row.original.id}
        partner={row.original}
        onShowDetail={onShowDetail}
      />
    ),
  }),
];
function PartnerTableAction(
  {
    id,
    partner,
    onShowDetail,
  }: {
    id: string;
    partner: Partner;
    onShowDetail: (partner: Partner) => void;
  }
) {
  return (
    <div className="inline-flex w-fit space-x-3">
      <PermissionGuard
        requiredPermissions={routes.apps.dcpam.partner.show.permission}
      >
        <Link
          aria-label="Show partner link"
          href={routes.apps.dcpam.partner.character.view.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                variant="ghost"
                size="sm"
                className="!h-4 !p-0"
              >
                <Bird className="aspect-square shrink-0" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>角色</p>
            </TooltipContent>
          </Tooltip>
        </Link>
        <Link
          aria-label="Show partner link"
          href={routes.apps.dcpam.partner.series.view.path(id)}
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                aria-label="Show role"
                variant="ghost"
                size="sm"
                className="!h-4 !p-0"
              >
                <Server className="aspect-square shrink-0" size={16} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>设备系列</p>
            </TooltipContent>
          </Tooltip>
        </Link>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Show partner"
              variant="ghost"
              size="sm"
              className="!h-4 !p-0"
              onClick={(event) => {
                event.stopPropagation();
                onShowDetail(partner);
              }}
            >
              <Eye className="text-base-content/70" size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>详细信息</TooltipContent>
        </Tooltip>
      </PermissionGuard>
    </div>
  );
}
