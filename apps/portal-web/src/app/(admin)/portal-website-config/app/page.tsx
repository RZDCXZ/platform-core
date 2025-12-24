import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getAppList } from "@/app/(admin)/portal-website-config/action";
import { routes } from "@/lib/route";

import { EditPortalAppList } from "./app-table";
import { EditPortalAppListProvider } from "./use-edit-app";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑 APP 列表 - Portal 设置",
};

async function EditPortalApplicationPage() {
  const { data: appList } = await getAppList();
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "Portal 设置",
            path: routes.apps.portalWebsiteConfig.index.path,
          },
          {
            label: "编辑APP列表",
            active: true,
          },
        ],
      }}
    >
      <EditPortalAppListProvider appList={appList || []}>
        <EditPortalAppList />
      </EditPortalAppListProvider>
    </ContentContainer>
  );
}

export default EditPortalApplicationPage;
