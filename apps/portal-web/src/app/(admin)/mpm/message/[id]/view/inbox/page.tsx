import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { ChannelConfigContent } from "@/app/(admin)/mpm/message/[id]/view/components/channel-config-content";
import { MessageInfo } from "@/app/(admin)/mpm/message/[id]/view/components/message-info";
import { getMessageAction } from "@/app/(admin)/mpm/message/action";
import { withKey } from "@/app/(admin)/mpm/utils";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "消息与推送管理 - 查看应用内消息 - Portal",
};

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<SearchParamsType>;
}

export default async function Page({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { key } = await searchParams;
  const projectKey = (Array.isArray(key) ? key[0] : key) || undefined;

  const result = await getMessageAction(id);

  if (!result.success || !result.data) {
    notFound();
  }

  const message = result.data;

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
            label: "查看应用内消息",
            active: true,
          },
        ],
      }}
    >
      <div className="bg-card shadow-card flex min-h-0 flex-1 overflow-x-auto rounded-lg border-[0.5px]">
        <MessageInfo message={message} title="应用内消息" />
        <ChannelConfigContent channelConfig={message.channelConfig} />
      </div>
    </ContentContainer>
  );
}
