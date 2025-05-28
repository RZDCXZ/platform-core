import { lodash } from "@repo/ts-utils/lodash";

import {
  listAllChatTopics,
  listAllTunedLlm,
} from "@/app/(admin)/dce/chat-topic/action";
import ChatTopicTab from "@/app/(admin)/dce/chat-topic/chat-topic-tab";
import { ChatTopicProvider } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { PageTitle } from "@/components/page-title";
import type { ListChatTopicQuery } from "@/features/chat-topics";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { ChatTopicTechInfoTable } from "./tech-info-table";
import ChatTopicTechInfoSearchBar from "./tech-info.search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "技术信息 -数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListChatTopicQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function TechInfoPage(props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const tunedLlms = (await listAllTunedLlm({})).data ?? [];
  const chatTopicRes = await listAllChatTopics(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            active: true,
          },
          {
            label: "聊天主题编辑",
            active: true,
          },
        ]}
        title="聊天主题编辑"
      />

      <ChatTopicProvider
        chatTopics={chatTopicRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={chatTopicRes.data?.total || 0}
        tunedLlms={tunedLlms}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ChatTopicTab />
          <ChatTopicTechInfoSearchBar />
          <ChatTopicTechInfoTable />
        </div>
      </ChatTopicProvider>
    </div>
  );
}
