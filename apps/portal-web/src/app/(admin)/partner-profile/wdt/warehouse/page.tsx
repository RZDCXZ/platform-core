import { PencilLineIcon } from "@repo/ui/icons";
import Link from "next/link";

import { getwdt } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { PortalWarehouseListTable } from "./warehouse-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "仓库管理 - Portal",
};

async function PortalWarehouselicationPage() {
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getwdt(user.scope);
  const warehouseList = result?.syncConfigWdtWeiWaiXuLie?.warehouse || [];

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的企业",
          active: true,
        },
        {
          label: "旺店通委外序列",
          active: true,
        },
        {
          label: "仓库管理",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-2">
          <div>「旺店通委外序列」导入配置</div>
          <PermissionGuard
            requiredPermissions={
              routes.apps.partnerProfile.wdt.warehouse.edit.permissions
            }
          >
            <Link href={routes.apps.partnerProfile.wdt.warehouse.edit.path}>
              <PencilLineIcon className="text-2xl text-[#1677FF]" />
            </Link>
          </PermissionGuard>
        </div>
      }
    >
      <PortalWarehouseListTable warehouseList={warehouseList} />
    </PageContainer>
  );
}

export default PortalWarehouselicationPage;
