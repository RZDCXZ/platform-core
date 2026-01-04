import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { settings } from "@/config";
import { listCocomateContents } from "@/features/website-content/service";
import { CocomatePage } from "@/features/website-content/types";
import { routes } from "@/lib/route";

import { CocomateForm } from "./cocomate-form";
import { CocomateProvider } from "./use-cocomate";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - Cocomate 产品详情 - Portal",
};

export default async function Page() {
  // 获取所有语言的数据列表
  const list = await listCocomateContents();

  // 直接从 list 构建数据对象
  const data = list.reduce(
    (acc, page) => {
      // 如果当前语言没有数据，或者新数据是 DRAFT 状态，则设置/覆盖
      if (!acc[page.langCode] || page.status === "DRAFT") {
        acc[page.langCode] = page;
      }
      return acc;
    },
    {} as Record<string, CocomatePage>,
  );

  return (
    <CocomateProvider data={data} wwwEndpoint={settings.www.endpoint}>
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "Cocomate 产品详情",
              active: true,
            },
          ],
        }}
      >
        <CocomateForm />
      </ContentContainer>
    </CocomateProvider>
  );
}
