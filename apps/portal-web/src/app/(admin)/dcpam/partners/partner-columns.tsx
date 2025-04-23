"use client";

import { Button } from "@repo/ui/button";
import { createColumnHelper } from "@repo/ui/data-table";
import { Smile } from "@repo/ui/icons";
import { Tooltip } from "@repo/ui/tooltip";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import type { Partner } from "@/features/partner";
import { routes } from "@/lib/route";

const columnHelper = createColumnHelper<Partner>();
export const partnerColumns = () => [
  columnHelper.accessor("name", {
    header: "企业名称",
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
  }),
  columnHelper.accessor("contactNum", {
    header: "联系方式",
  }),

  columnHelper.display({
    id: "actions",
    header: "操作",
    cell: ({ row }) => <PartnerTableAction id={row.original.id} />,
  }),
];
function PartnerTableAction({ id }: { id: string }) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard
        requiredPermissions={[routes.apps.dcpam.partner.show.permission]}
      >
        <Link
          aria-label="Show partner link"
          href={routes.apps.dcpam.partner.character.view.path(id)}
        >
          <Tooltip
            color="secondary"
            dataTheme="light"
            message="角色"
            position="top"
          >
            <Button
              aria-label="Show role"
              color="ghost"
              shape="square"
              size="sm"
            >
              <Smile className="text-base-content/70" size={16} />
            </Button>
          </Tooltip>
        </Link>
      </PermissionGuard>
    </div>
  );
}
