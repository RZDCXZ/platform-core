import { ListChatTopicQuery } from "@/features/chat-topics";
import { parsePaginationParams } from "@/helpers/search";
import { SearchParamsType } from "@/types/search";
import { Metadata } from "next";
import { listAllChatTopics } from "../action";
import { PageTitle } from "@/components/page-title";
import { ChatTopicProvider } from "../use-chat-topic";
import { lodash } from "@repo/ts-utils/lodash";
import ChatTopicBaseInfoSearchBar from "./base-info.search";
import { ChatTopicBaseInfoTable } from "./base-info-table";

export const metadata: Metadata = {
  title: "基本信息 - 数字内容编辑 - Portal",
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

export default async function BaseInfoPage({
  params,
  searchParams,
}: {
  params: Record<string, string>;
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
      >
        <div className="flex flex-col flex-grow overflow-hidden gap-y-4">
          <ChatTopicBaseInfoSearchBar />
          <ChatTopicBaseInfoTable />
        </div>
      </ChatTopicProvider>
    </div>
  );
}
