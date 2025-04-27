import { lodash } from "@repo/ts-utils/lodash";
import type { Metadata } from "next";

import { listAllChatTopics } from "@/app/(admin)/dce/chat-topic/action";
import { ChatTopicProvider } from "@/app/(admin)/dce/chat-topic/use-chat-topic";
import { PageTitle } from "@/components/page-title";
import { type ListChatTopicQuery } from "@/features/chat-topics";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";
import TriggerInfoDrawer from "./trigger-edit/trigger-edit-drawer";
import TriggerInfoSearchBar from "./trigger-info-search";
import { TriggerInfoTable } from "./trigger-info-table";
import { TriggerProvider } from "./use-trigger";

export const metadata: Metadata = {
  title: "触发器信息 - 数字内容编辑 - Portal",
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

export default async function InfoPage({
  searchParams,
}: {
  searchParams: SearchParamsType;
}) {
  const chatTopicRes = await listAllChatTopics(toQuery(searchParams));

  return (
    <div className="h-[calc(100vh-104px)] overflow-hidden flex flex-col gap-y-4">
      <PageTitle
        breadCrumbItems={[
          { label: "数字内容编辑", active: true },
          { label: "聊天主题编辑", active: true },
        ]}
        title="触发器信息"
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
      >
        <TriggerProvider>
          <div className="flex flex-col flex-grow overflow-hidden gap-y-4">
            <TriggerInfoSearchBar />
            <TriggerInfoTable />
            <TriggerInfoDrawer />
          </div>
        </TriggerProvider>
      </ChatTopicProvider>
    </div>
  );
}
