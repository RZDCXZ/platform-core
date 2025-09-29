import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import { CpbOverview } from "./cpb-overview";
export default function CpbOverviewLayout() {
  return (
    <div className="flex h-[calc(100vh-112px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "角色活跃度看板",
            path: routes.apps.cpb.index.path,
          },
          {
            label: "概览",
            active: true,
          },
        ]}
      />
      <CpbOverview />
    </div>
  );
}
