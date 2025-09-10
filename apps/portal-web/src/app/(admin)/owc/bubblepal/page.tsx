import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { getProductDetailPage } from "@/features/website-content/service";
import { routes } from "@/lib/route";

import { BubblepalForm } from "./bubblepal-form";
import { BubblePalProvider } from "./use-bubblepal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - BubblePal 产品详情 - Portal",
};

export default async function Page() {
  const data = await getProductDetailPage("zh");

  return (
    <BubblePalProvider data={data}>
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
        <BubblepalForm />
      </div>
    </BubblePalProvider>
  );
}
