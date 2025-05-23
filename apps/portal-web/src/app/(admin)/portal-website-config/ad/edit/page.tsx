import { getAd } from "@/app/action";
import { PageContainer } from "@/components/page-container";
import { routes } from "@/lib/route";

import { EditPortalAd } from "./edit-ad";
import { EditPortalAdProvider } from "./use-edit-ad";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑广告图片 - Portal 设置",
};

async function EditPortalAdPage() {
  const ad = await getAd();
  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "Portal 设置",
          path: routes.apps.portalWebsiteConfig.index.path,
        },
        {
          label: "广告图片",
          path: routes.apps.portalWebsiteConfig.ad.index.path,
        },
        {
          label: "编辑广告图片",
          active: true,
        },
      ]}
      title="编辑广告图片"
      contentClassName="bg-transparent"
    >
      <EditPortalAdProvider images={ad.data?.images || []}>
        <EditPortalAd />
      </EditPortalAdProvider>
    </PageContainer>
  );
}

export default EditPortalAdPage;
