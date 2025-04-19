import { lodash } from '@repo/ts-utils/lodash';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { PageTitle } from '@/components/page-title';
import type { ListChatTopicQuery, TunedLLM } from '@/features/chat-topics';
import { parsePaginationParams } from '@/helpers/search';
import type { SearchParamsType } from '@/types/search';

import { listAllChatTopics, listAllTunedLlm } from './action';
import { ChatTopicTable } from './chat-topic-table';
import ChatTopicSearchBar from './chat-topic.search';
import { DceChatTopicPage } from './type';
import { ChatTopicProvider } from './use-chat-topic';

export const metadata: Metadata = {
  title: '数字内容编辑 - Portal',
};

const toQuery = (searchParams: SearchParamsType): ListChatTopicQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset,
    limit,
    sort: '-createAt',
  };
};

export default async function InfoPage({
  params,
  searchParams,
}: {
  params: Record<string, string>;
  searchParams: SearchParamsType;
}) {
  const type = params.type as DceChatTopicPage;
  if (!Object.values(DceChatTopicPage).includes(type)) return notFound();
  let tunedLlms: TunedLLM[] = [];
  type === DceChatTopicPage.TECH_INFO &&
    (tunedLlms = (await listAllTunedLlm({})).data ?? []);

  const chatTopicRes = await listAllChatTopics(toQuery(searchParams));

  return (
    <div className="h-[calc(100vh-104px)] overflow-hidden flex flex-col gap-y-4">
      <PageTitle
        breadCrumbItems={[
          { label: '数字内容编辑', active: true },
          { label: '聊天主题编辑', active: true },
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
        type={type}
      >
        <div className="flex flex-col flex-grow overflow-hidden gap-y-4">
          <ChatTopicSearchBar />
          <ChatTopicTable />
        </div>
      </ChatTopicProvider>
    </div>
  );
}
