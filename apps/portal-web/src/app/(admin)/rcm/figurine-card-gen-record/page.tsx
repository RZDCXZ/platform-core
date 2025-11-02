import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - F 卡生成记录 - Portal",
};

export default async function Page() {

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "F 卡生成记录",
            active: true,
          },
        ]}
      />
      <div>F 卡生成记录</div>
    </div>
  );
}
