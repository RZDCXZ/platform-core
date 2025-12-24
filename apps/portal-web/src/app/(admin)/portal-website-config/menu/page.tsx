import { PenLine } from "lucide-react";
import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMenu } from "@/app/(admin)/portal-website-config/action";
import { PermissionGuard } from "@/components/permission-guard";
import { routes } from "@/lib/route";

import { PortalMenuCard } from "./menu-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "菜单 - Portal 设置",
};

async function PortalMenuPage() {
  const { data: menu } = await getMenu();

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "Portal 设置",
            path: routes.apps.portalWebsiteConfig.index.path,
          },
          {
            label: "菜单",
            active: true,
          },
        ],
        title: (
          <div className="flex items-center justify-start gap-2">
            <div>菜单</div>
            <PermissionGuard
              requiredPermissions={
                routes.apps.portalWebsiteConfig.menu.edit.permissions
              }
            >
              <Link href={routes.apps.portalWebsiteConfig.menu.edit.path}>
                <PenLine
                  className="text-primary cursor-pointer"
                  size={20}
                  data-cy="menu-edit-button"
                />
              </Link>
            </PermissionGuard>
          </div>
        ),
      }}
    >
      <PortalMenuCard menuItems={menu?.items || []} />
    </ContentContainer>
  );
}

export default PortalMenuPage;
