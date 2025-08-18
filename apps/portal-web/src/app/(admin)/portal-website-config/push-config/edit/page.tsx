import { Metadata } from "next";

import { getPushProjectId } from "@/app/(admin)/portal-website-config/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { EditPortalPushConfig } from "./edit-push";
export const metadata: Metadata = {
  title: "编辑消息所属项目 - Portal 设置",
};

async function EditPortalPushConfigPage() {
  const { data: projectId } = await getPushProjectId();

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "Portal 设置",
          path: routes.apps.portalWebsiteConfig.index.path,
        },
        {
          label: "消息所属项目",
          path: routes.apps.portalWebsiteConfig.push.index.path,
        },
        {
          label: "编辑消息所属项目",
          active: true,
        },
      ]}
      contentClassName="bg-transparent"
    >
      <EditPortalPushConfig projectId={projectId} />
    </PageContainer>
  );
}

export default EditPortalPushConfigPage;
