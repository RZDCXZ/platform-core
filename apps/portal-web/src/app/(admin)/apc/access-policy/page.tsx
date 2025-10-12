import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "访问策略配置 - 访问策略 - Portal",
};

export default async function Page() {

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "访问策略配置",
            path: routes.apps.apc.index.path,
          },
          {
            label: "访问策略",
            active: true,
          },
        ]}
      />

      <div>访问策略</div>
    </div>
  );
}
