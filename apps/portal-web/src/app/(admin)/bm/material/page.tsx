import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BOM 管理 - 物料列表 - Portal",
};

export default async function Page() {

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "BOM 管理",
            path: routes.apps.bm.index.path,
          },
          {
            label: "物料列表",
            active: true,
          },
        ]}
      />

      <div>访问策略</div>
    </div>
  );
}
