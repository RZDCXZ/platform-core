import { PenLine } from "lucide-react";
import Link from "next/link";

import { getAppList } from "@/app/(admin)/portal-website-config/action";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import { routes } from "@/lib/route";

import { PortalAppListTable } from "./app-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "APP 列表 - Portal 设置",
};

async function PortalApplicationPage() {
  const { data: appList } = await getAppList();

  return (
    <PageContainer
      className="h-full"
      contentClassName="overflow-hidden"
      breadCrumbItems={[
        {
          label: "Portal 设置",
          path: routes.apps.portalWebsiteConfig.index.path,
        },
        {
          label: "APP 列表",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-3">
          <div>APP 列表</div>
          <PermissionGuard
            requiredPermissions={
              routes.apps.portalWebsiteConfig.app.edit.permissions
            }
          >
            <Link href={routes.apps.portalWebsiteConfig.app.edit.path}>
              <PenLine
                className="text-primary cursor-pointer"
                size={20}
                data-cy="app-edit-button"
              />
            </Link>
          </PermissionGuard>
        </div>
      }
    >
      <PortalAppListTable appList={appList || []} />
    </PageContainer>
  );
}

export default PortalApplicationPage;
