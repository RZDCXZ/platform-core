import { notFound } from "next/navigation";

import { getMessageAction } from "@/app/(admin)/mpm/message/action";
import { withKey } from "@/app/(admin)/mpm/utils";
import { PageTitle } from "@/components/page-title";
import { getPushProject } from "@/features/push/project";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { AppPushMessageEditForm } from "./message-edit-form";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 编辑推送消息 - Portal",
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsType>;
}

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { key } = await searchParams;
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

  const result = await getMessageAction(id);

  if (!result.success || !result.data) {
    return notFound();
  }

  const message = result.data;

  if (message.messageStatus !== "DRAFT") {
    return notFound();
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
            label: "编辑推送消息",
            active: true,
          },
        ]}
      />
      <div className="h-full flex-1 overflow-x-auto">
        <AppPushMessageEditForm
          message={message}
          projectId={projectId}
          projectKey={projectKey}
        />
      </div>
    </div>
  );
}
