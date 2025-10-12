import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BOM 管理 - 已存档物料 - Portal",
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
            label: "已存档物料",
            active: true,
          },
        ]}
      />

      <div>已存档物料</div>
    </div>
  );
}
