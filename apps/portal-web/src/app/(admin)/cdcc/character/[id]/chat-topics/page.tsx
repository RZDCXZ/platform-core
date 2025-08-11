import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import type { ListChatTopicWithAccessPolicyQuery } from "@/features/chat-topics";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import {
  getCharacterName,
  listAccessPoliciesWithCharacter,
  listAllChatTopicWithPolicy,
} from "./action";
import { ChatTopicTable } from "./chat-topics-table";
import ChatTopicSearchBar from "./chat-topics.search";
import { ChatTopicProvider } from "./use-chat-topics";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "角色管理 - Portal",
};
const toQuery = (
  scope: string[],
  searchParams: SearchParamsType,
): ListChatTopicWithAccessPolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    scope,
  };
};

async function ChatTopicListPage(props: {
  params: Promise<Record<string, string>>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const chatTopicResp = await listAllChatTopicWithPolicy(
    toQuery([params.id], searchParams),
  );
  const { data: characterName = "" } = await getCharacterName(params.id);

  const { data: accessPolicies = [] } = await listAccessPoliciesWithCharacter([
    params.id,
  ]);
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        showBack={true}
        breadCrumbItems={[
          {
            label: "角色数字内容配置",
            path: routes.apps.cdcc.index.path,
          },
          {
            label: "角色列表",
            path: routes.apps.cdcc.index.path,
          },
          {
            label: "聊天主题配置",
            active: true,
          },
        ]}
      />
      <ChatTopicProvider
        accessPolicies={accessPolicies}
        characterName={characterName}
        chatTopics={chatTopicResp.data?.result || []}
        characterId={params.id}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={chatTopicResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ChatTopicSearchBar />
          <ChatTopicTable />
        </div>
      </ChatTopicProvider>
    </div>
  );
}

export default ChatTopicListPage;
