import { isArray } from "lodash";

import { withKey } from "@/app/(admin)/mpm/utils";
import { PageTitle } from "@/components/page-title";
import type { ListMessagesQuery } from "@/features/push/message";
import {
  parsePaginationParams,
  parseTimeRange,
  parseToArray,
} from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listMessagesAction } from "./action";
import { MessageSearchBar } from "./message-search";
import { MessageTable } from "./message-table";
import { MessagesProvider } from "./use-message";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "消息与推送管理 - 消息列表 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListMessagesQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);

  const timeParams = parseTimeRange(searchParams);
  const tags = parseToArray(searchParams.tags);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );

  return {
    offset,
    limit,
    sort: "-createAt",
    ...restParams,
    ...timeParams,
    tags,
  };
};

async function MessageListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { key } = searchParams;
  const projectKey = Array.isArray(key) ? key[0] : key;

  const messagesResp = await listMessagesAction({
    ...toQuery(searchParams),
    key: projectKey,
  });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: withKey(routes.apps.mpm.index.path, projectKey),
          },
          {
            label: "消息列表",
            active: true,
          },
        ]}
      />
      <MessagesProvider
        messages={messagesResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={messagesResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <MessageSearchBar />
          <MessageTable />
        </div>
      </MessagesProvider>
    </div>
  );
}

export default MessageListPage;
