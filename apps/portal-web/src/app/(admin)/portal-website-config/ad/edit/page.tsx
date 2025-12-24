import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getAd } from "@/app/action";
import { routes } from "@/lib/route";

import { EditPortalAd } from "./edit-ad";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑广告图片 - Portal 设置",
};

async function EditPortalAdPage() {
  const ad = await getAd();
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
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
        ],
      }}
    >
      <EditPortalAd images={ad.data?.images || []} />
    </ContentContainer>
  );
}

export default EditPortalAdPage;
