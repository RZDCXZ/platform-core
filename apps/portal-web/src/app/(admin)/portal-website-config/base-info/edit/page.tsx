import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getBaseInfo } from "@/app/(admin)/portal-website-config/action";
import { routes } from "@/lib/route";

import { EditPortalBaseInfo } from "./edit-base-info";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑基本信息 - Portal 设置",
};

async function EditPortalBaseInfoPage() {
  const { data: baseInfo } = await getBaseInfo();

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "Portal 设置",
            path: routes.apps.portalWebsiteConfig.index.path,
          },
          {
            label: "基本信息",
            path: routes.apps.portalWebsiteConfig.baseInfo.index.path,
          },
          {
            label: "编辑基本信息",
            active: true,
          },
        ],
      }}
    >
      <EditPortalBaseInfo baseInfo={baseInfo} />
    </ContentContainer>
  );
}

export default EditPortalBaseInfoPage;
