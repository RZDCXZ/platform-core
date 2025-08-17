import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 投递记录 - Portal",
};

export default async function Page() {

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: routes.apps.mpm.index.path,
          },
          {
            label: "投递记录",
            path: routes.apps.mpm.deliveryRecord.index.path,
          },
          {
            label: "查看投递记录",
            active: true,
          },
        ]}
      />
      投递记录
    </div>
  );
}
