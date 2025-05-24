import { getAppList } from "@/app/(admin)/portal-website-config/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { EditPortalAppList } from "./edit-app";
import { EditPortalAppListProvider } from "./use-edit-app";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑 APP 列表 - Portal 设置",
};

async function EditPortalApplicationPage() {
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
          label: "APP列表",
          path: routes.apps.portalWebsiteConfig.app.index.path,
        },
        {
          label: "编辑APP列表",
          active: true,
        },
      ]}
      title="编辑APP列表"
    >
      <EditPortalAppListProvider appList={appList || []}>
        <EditPortalAppList />
      </EditPortalAppListProvider>
    </PageContainer>
  );
}

export default EditPortalApplicationPage;
