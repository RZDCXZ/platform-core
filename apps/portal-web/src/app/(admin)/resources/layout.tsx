import { Plus } from "@repo/ui/icons";
import Link from "next/link";
import { notFound } from "next/navigation";

import AdminLayout from "@/app/(admin)/(layout)";
import { MenuList } from "@/app/(admin)/(layout)/components/menu-list";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PermissionGuard } from "@/components/permission-guard";
import { routes } from "@/lib/route";
import type { IMenuItem } from "@/types/layout/admin";

import { listAllResourceLabel } from "./action";

export const dynamic = "force-dynamic";

interface ResourceLayoutProps {
  children: React.ReactNode;
}

export default async function ResourceLayout({
  children,
}: ResourceLayoutProps) {
  const { data: resultData } = await getPartnerByCurrentUser();
  if (!resultData) {
    return notFound();
  }
  const { data: resourceLabels = [] } = await listAllResourceLabel({
    partnerId: resultData.id,
  });

  const menuItems: IMenuItem[] = [
    {
      key: "resource-label",
      isTitle: true,
      label: "资源管理",
    },
    {
      key: "resource-label-create",
      label: (
        <div className="flex items-center gap-3">
          标签
          <PermissionGuard
            requiredPermissions={routes.apps.resourceLabels.create.permissions}
          >
            <Link href={routes.apps.resourceLabels.create.path}>
              <Plus className="w-5 h-5" />
            </Link>
          </PermissionGuard>
        </div>
      ),
      permissions: routes.apps.resourceLabels.create.permissions,
      url: routes.apps.resourceLabels.create.path,
      children: resourceLabels.map((label) => ({
        key: `resource-label-${label.id}`,
        label: (
          <div className="group-[.active]:font-medium">
            {label.name}({label.resourceCount})
          </div>
        ),
        url: routes.apps.resourceLabels.show.path(label.id),
        matchUrls: [routes.apps.resourceLabels.edit.path(label.id)],
        permissions: routes.apps.resourceLabels.show.permissions,
      })),
    },
    {
      key: "resource-manage",
      label: "所有资源",
      url: routes.apps.resource.index.path,
      permissions: routes.apps.resource.index.permissions,
    },
  ];
  return (
    <AdminLayout leftbar={<MenuList menuItems={menuItems} />}>
      {children}
    </AdminLayout>
  );
}
