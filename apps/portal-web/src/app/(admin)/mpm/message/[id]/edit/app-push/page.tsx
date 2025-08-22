import { notFound } from "next/navigation";

import { getMessageAction } from "@/app/(admin)/mpm/message/action";
import { PageTitle } from "@/components/page-title";
import { getPortalPushConfig } from "@/features/portal-website-config";
import { routes } from "@/lib/route";

import { AppPushMessageEditForm } from "./message-edit-form";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 编辑推送消息 - Portal",
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function Page({ params }: PageProps) {
  const { id } = await params;
  const result = await getMessageAction(id);
  const pushConfig = await getPortalPushConfig();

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
            path: routes.apps.mpm.index.path,
          },
          {
            label: "消息列表",
            path: routes.apps.mpm.message.index.path,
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
          projectId={pushConfig?.projectId}
        />
      </div>
    </div>
  );
}
