import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { withKey } from "@/app/(admin)/mpm/utils";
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
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        showBack: true,
        breadCrumbItems: [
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
        ],
      }}
    >
      <AppPushMessageForm projectId={projectId} projectKey={projectKey} />
    </ContentContainer>
  );
}
