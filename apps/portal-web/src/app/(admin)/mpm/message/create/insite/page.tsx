import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 新建应用内消息 - Portal",
};

export default async function Page() {
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        showBack={true}
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: routes.apps.mpm.index.path,
          },
          {
            label: "消息列表",
            path: routes.apps.mpm.message.index.path,
          },
          {
            label: "新建应用内消息",
            active: true,
          },
        ]}
      />
      新建应用内消息
    </div>
  );
}
