import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "用户反馈 - 心愿单 - Portal",
};

export default async function Page() {

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "用户反馈",
            path: routes.apps.cf.index.path,
          },
          {
            label: "心愿单",
            active: true,
          },
        ]}
      />
      <div>不良行为报告</div>
    </div>
  );
}
