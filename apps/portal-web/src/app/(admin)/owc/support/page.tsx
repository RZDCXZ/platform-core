import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { settings } from "@/config";
import { listFaqContents } from "@/features/website-content/service";
import { FaqPage } from "@/features/website-content/types";
import { routes } from "@/lib/route";

import { FaqContent } from "./faq-content";
import { FaqToolbar } from "./faq-toolbar";
import { SupportProvider } from "./use-support";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 支持中心 - Portal",
};

export default async function Page() {
  // 获取所有语言的数据列表
  const list = await listFaqContents();

  // 直接从 list 构建数据对象
  const data = list.reduce(
    (acc, page) => {
      // 如果当前语言没有数据，或者新数据是 DRAFT 状态，则设置/覆盖
      if (!acc[page.langCode] || page.status === "DRAFT") {
        acc[page.langCode] = page;
      }
      return acc;
    },
    {} as Record<string, FaqPage>,
  );

  return (
    <SupportProvider data={data} wwwEndpoint={settings.www.endpoint}>
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "支持中心",
              active: true,
            },
          ],
        }}
      >
        <FaqToolbar />
        <FaqContent />
      </ContentContainer>
    </SupportProvider>
  );
}
