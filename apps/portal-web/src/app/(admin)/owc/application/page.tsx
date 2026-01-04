import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { settings } from "@/config";
import { listApplicationContents } from "@/features/website-content/application/service";
import { ApplicationPage } from "@/features/website-content/application/types";
import { routes } from "@/lib/route";

import { ApplicationForm } from "./application-form";
import { ApplicationProvider } from "./use-application";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 应用下载 - Portal",
};

export default async function Page() {
  // 获取所有语言的数据列表
  const list = await listApplicationContents();
  const previewEndpoint = settings.www.endpoint;

  // 直接从 list 构建数据对象
  const data = list.reduce(
    (acc, shop) => {
      // 如果当前语言没有数据，或者新数据是 DRAFT 状态，则设置/覆盖
      if (!acc[shop.langCode] || shop.status === "DRAFT") {
        acc[shop.langCode] = shop;
      }
      return acc;
    },
    {} as Record<string, ApplicationPage>,
  );

  return (
    <ApplicationProvider data={data} previewEndpoint={previewEndpoint}>
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "应用下载",
              active: true,
            },
          ],
        }}
      >
        <ApplicationForm />
      </ContentContainer>
    </ApplicationProvider>
  );
}
