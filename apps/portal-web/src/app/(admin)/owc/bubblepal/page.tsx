import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { routes } from "@/lib/route";

import { BubblePalContent } from "./bubblepal-content";
import { BubblePalToolbar } from "./bubblepal-toolbar";
import { BubblePalProvider } from "./use-bubblepal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - BubblePal 产品详情 - Portal",
};

export default async function Page() {
  return (
    <BubblePalProvider>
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
        <BubblePalToolbar />
        <BubblePalContent />
      </div>
    </BubblePalProvider>
  );
}
