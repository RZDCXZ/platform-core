import { lodash } from "@repo/ts-utils/lodash";
import { type Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { settings } from "@/config";
import { type ListChatTopicQuery } from "@/features/chat-topics";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { type SearchParamsType } from "@/types/search";

import { listAllChatTopics, listAllTunedLlm } from "./action";
import { ChatTopicSearchBar } from "./chat-topic-search";
import { ChatTopicTable } from "./chat-topic-table";
import TriggerInfoDrawer from "./trigger-edit/trigger-edit-drawer";
import { ChatTopicProvider } from "./use-chat-topic";
import { TriggerProvider } from "./use-trigger";

export const metadata: Metadata = {
  title: "聊天主题编辑 - 数字内容编辑 - Portal",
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

export default async function ChatTopicPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const currentTab = (searchParams.tab as string) || "base-info";

  const chatTopicRes = await listAllChatTopics(toQuery(searchParams));
  const tunedLlms = (await listAllTunedLlm({})).data ?? [];

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "数字内容编辑",
            path: routes.apps.dce.index.path,
          },
          {
            label: "聊天主题编辑",
            active: true,
          },
        ]}
      />

      <ChatTopicProvider
        chatTopics={chatTopicRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={chatTopicRes.data?.total || 0}
        tunedLlms={tunedLlms}
      >
        <TriggerProvider wwwEndpoint={settings.www.endpoint}>
          <div className="flex grow flex-col gap-y-6 overflow-hidden">
            <ChatTopicSearchBar />
            <ChatTopicTable currentTab={currentTab} />
            <TriggerInfoDrawer />
          </div>
        </TriggerProvider>
      </ChatTopicProvider>
    </div>
  );
}
