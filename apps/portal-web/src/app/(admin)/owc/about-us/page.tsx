import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { settings } from "@/config";
import { listAboutUsContents } from "@/features/website-content/about-us/service";
import { AboutUsPage } from "@/features/website-content/about-us/types";
import { routes } from "@/lib/route";

import { AboutUsForm } from "./about-us-form";
import { AboutUsProvider } from "./use-about-us";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 关于我们 - Portal",
};

export default async function Page() {
  // 获取所有语言的数据列表
  const list = await listAboutUsContents();
  const previewEndpoint = settings.www.endpoint;
  const data = list.reduce(
    (acc, page) => {
      // 如果当前语言没有数据，或者新数据是 DRAFT 状态，则设置/覆盖
      if (!acc[page.langCode] || page.status === "DRAFT") {
        acc[page.langCode] = page;
      }
      return acc;
    },
    {} as Record<string, AboutUsPage>,
  );
  return (
    <AboutUsProvider data={data} previewEndpoint={previewEndpoint}>
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "关于我们",
              active: true,
            },
          ],
        }}
      >
        <AboutUsForm />
      </ContentContainer>
    </AboutUsProvider>
  );
}
