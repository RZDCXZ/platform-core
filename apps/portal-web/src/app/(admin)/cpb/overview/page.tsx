import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { routes } from "@/lib/route";

import { CpbOverview } from "./cpb-overview";
export default function CpbOverviewLayout() {
  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "角色活跃度看板",
            path: routes.apps.cpb.index.path,
          },
          {
            label: "概览",
            active: true,
          },
        ],
      }}
    >
      <CpbOverview />
    </ContentContainer>
  );
}
