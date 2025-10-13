import { isArray } from "lodash";
import { type Metadata } from "next";

import { listLabelsAction } from "@/app/(admin)/dce/components/label/action.ts";
import { PageTitle } from "@/components/page-title";
import { settings } from "@/config";
import { type ListChatTopicQuery } from "@/features/chat-topics";
import { listDeviceSeries } from "@/features/device-series";
import { listScopes } from "@/features/namespace";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { type SearchParamsType } from "@/types/search";

import {
  fetchAllCharactersAction,
  listAllChatTopics,
  listAllTunedLlm,
} from "./action";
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
  const chatTopicRes = await listAllChatTopics(toQuery(searchParams));
  const tunedLlms = (await listAllTunedLlm({})).data ?? [];
  const labels = (await listLabelsAction({ sort: "-createAt" })).data ?? [];

  // 获取配置信息相关的数据
  const scopes = (await listScopes({ limit: 1000, count: false })).result ?? [];
  const deviceSeries = (await listDeviceSeries({
    limit: 1000, count: false
  })).result ?? [];
  const characters = (await fetchAllCharactersAction()).data?.result ?? [];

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
        pageIndex={
          searchParams.pageIndex ? Number(searchParams.pageIndex) : 0
        }
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={chatTopicRes.data?.total || 0}
        tunedLlms={tunedLlms}
        labels={labels}
        scopes={scopes}
        deviceSeries={deviceSeries}
        characters={characters}
      >
        <TriggerProvider wwwEndpoint={settings.www.endpoint}>
          <div className="flex grow flex-col gap-y-6 overflow-hidden">
            <ChatTopicSearchBar />
            <ChatTopicTable />
            <TriggerInfoDrawer />
          </div>
        </TriggerProvider>
      </ChatTopicProvider>
    </div>
  );
}
