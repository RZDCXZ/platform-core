import { PencilLineIcon } from "@repo/ui/icons";
import Link from "next/link";

import { getBaseInfo } from "@/app/(admin)/portal-website-config/action";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import { routes } from "@/lib/route";

import { PortalBaseInfoCard } from "./base-info-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "基本信息 - Portal 设置",
};

async function PortalBaseInfoPage() {
  const { data: baseInfo } = await getBaseInfo();

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "Portal 设置",
          path: routes.apps.portalWebsiteConfig.index.path,
        },
        {
          label: "基本信息",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-2">
          <div>基本信息</div>
          <PermissionGuard
            requiredPermissions={
              routes.apps.portalWebsiteConfig.baseInfo.edit.permissions
            }
          >
            <Link href={routes.apps.portalWebsiteConfig.baseInfo.edit.path}>
              <PencilLineIcon
                className="text-2xl text-[#1677FF]"
                data-cy="base-info-edit-btn"
              />
            </Link>
          </PermissionGuard>
        </div>
      }
    >
      <PortalBaseInfoCard baseInfo={baseInfo} />
    </PageContainer>
  );
}

export default PortalBaseInfoPage;
