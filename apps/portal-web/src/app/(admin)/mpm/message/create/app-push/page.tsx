import { withKey } from "@/app/(admin)/mpm/utils";
import { PageTitle } from "@/components/page-title";
import { getPushProject } from "@/features/push/project";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { AppPushMessageForm } from "./message-form";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 新建推送消息 - Portal",
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { key } = searchParams;
  const projectKey = Array.isArray(key) ? key[0] : key;

  let projectId: string | undefined;
  if (projectKey) {
    try {
      const project = await getPushProject(`key:${projectKey}`);
      projectId = project?.id;
    } catch {
      projectId = undefined;
    }
  }

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col overflow-hidden">
      <PageTitle
        showBack={true}
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: withKey(routes.apps.mpm.index.path, projectKey),
          },
          {
            label: "消息列表",
            path: withKey(routes.apps.mpm.message.index.path, projectKey),
          },
          {
            label: "新建推送消息",
            active: true,
          },
        ]}
      />
      <div className="h-full flex-1 overflow-x-auto">
        <AppPushMessageForm projectId={projectId} projectKey={projectKey} />
      </div>
    </div>
  );
}
