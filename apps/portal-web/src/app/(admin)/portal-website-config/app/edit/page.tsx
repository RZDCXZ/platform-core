import { getAppList } from "@/app/(admin)/portal-website-config/action";
import { PageTitle } from "@/components/page-title";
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
    <div className="flex h-[calc(100vh-104px)] flex-col gap-y-4 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "Portal 设置",
            path: routes.apps.portalWebsiteConfig.index.path,
          },
          {
            label: "APP 列表",
            path: routes.apps.portalWebsiteConfig.app.index.path,
          },
          {
            label: "编辑",
            active: true,
          },
        ]}
        title="编辑 APP 列表"
      />

      <EditPortalAppListProvider appList={appList || []}>
        <EditPortalAppList />
      </EditPortalAppListProvider>
    </div>
  );
}

export default EditPortalApplicationPage;
