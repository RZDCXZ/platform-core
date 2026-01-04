import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMenu } from "@/app/(admin)/portal-website-config/action";
import { routes } from "@/lib/route";

import { EditPortalMenu } from "./edit-menu";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑菜单 - Portal 设置",
};

async function EditPortalMenuPage() {
  const { data: menu } = await getMenu();

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "Portal 设置",
            path: routes.apps.portalWebsiteConfig.index.path,
          },
          {
            label: "菜单",
            path: routes.apps.portalWebsiteConfig.menu.index.path,
          },
          {
            label: "编辑",
            active: true,
          },
        ],
      }}
    >
      <EditPortalMenu menuItems={menu?.items || []} />
    </ContentContainer>
  );
}

export default EditPortalMenuPage;
