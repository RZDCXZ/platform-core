import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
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

  // 直接从 list 构建数据对象
  const data = list.reduce(
    (acc, page) => {
      acc[page.langCode] = page;
      return acc;
    },
    {} as Record<string, ApplicationPage>,
  );

  return (
    <ApplicationProvider data={data}>
      <div className="flex h-[calc(100vh-192px)] flex-col gap-y-6 overflow-hidden">
        <PageTitle
          breadCrumbItems={[
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "应用下载",
              active: true,
            },
          ]}
        />
        <ApplicationForm />
      </div>
    </ApplicationProvider>
  );
}
