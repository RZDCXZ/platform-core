import { PencilLineIcon } from "lucide-react";
import Link from "next/link";

import { getwdt } from "@/app/(admin)/partner-profile/user-mgt/action";
import { listResellerByPartner } from "@/app/(admin)/partner-profile/wdt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import { PermissionGuard } from "@/components/permission-guard";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { PortalStoreListTable } from "./store-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "店铺管理 - Portal",
};

async function PortalStorelicationPage() {
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getwdt(user.scope);
  const storeList = result?.syncConfigWdtWeiWaiXuLie?.store || [];
  // 经销商
  const { data: resellers = [] } = await listResellerByPartner({
    bu: result?.loginNsKey,
  });
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "我的企业",
          path: routes.apps.partnerProfile.info.path,
        },
        {
          label: "旺店通委外序列",
          path: routes.apps.partnerProfile.wdt.warehouse.index.path,
        },
        {
          label: "店铺管理",
          active: true,
        },
      ]}
      title={
        <div className="flex items-center justify-start gap-3">
          <div>「旺店通委外序列」导入配置</div>
          <PermissionGuard
            requiredPermissions={
              routes.apps.partnerProfile.wdt.store.edit.permissions
            }
          >
            <Link href={routes.apps.partnerProfile.wdt.store.edit.path}>
              <PencilLineIcon className="text-primary text-2xl" />
            </Link>
          </PermissionGuard>
        </div>
      }
    >
      <PortalStoreListTable resellers={resellers} storeList={storeList} />
    </PageContainer>
  );
}

export default PortalStorelicationPage;
