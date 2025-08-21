import { PageTitle } from "@/components/page-title";
import { getPortalPushConfig } from "@/features/portal-website-config";
import { routes } from "@/lib/route";

import { InsiteMessageForm } from "./insite-message-form";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 新建应用内消息 - Portal",
};

export default async function Page() {
  const pushConfig = await getPortalPushConfig();

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col overflow-hidden">
      <PageTitle
        showBack={true}
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: routes.apps.mpm.index.path,
          },
          {
            label: "消息列表",
            path: routes.apps.mpm.message.index.path,
          },
          {
            label: "新建应用内消息",
            active: true,
          },
        ]}
      />
      <div className="h-full flex-1 overflow-x-auto">
        <InsiteMessageForm projectId={pushConfig?.projectId} />
      </div>
    </div>
  );
}
