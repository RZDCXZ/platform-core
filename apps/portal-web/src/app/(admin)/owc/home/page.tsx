import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import { HomeContent } from "./home-content";
import { HomeToolbar } from "./home-toolbar";
import { HomeProvider } from "./use-home";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 首页 - Portal",
};

export default async function Page() {
  return (
    <HomeProvider>
      <div className="mt-6 flex h-[calc(100vh-192px)] flex-col gap-y-6 overflow-hidden">
        <PageTitle
          breadCrumbItems={[
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "BubblePal 产品详情",
              active: true,
            },
          ]}
        />
        <HomeToolbar />
        <HomeContent />
      </div>
    </HomeProvider>
  );
}
