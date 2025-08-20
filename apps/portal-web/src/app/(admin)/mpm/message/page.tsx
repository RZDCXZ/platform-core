import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import dayjs from "@/dayjs-config";
import type { ListMessagesQuery } from "@/features/message";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listMessagesAction } from "./action";
import { DeleteMessageModal } from "./delete-message";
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
  const createAtStart = Array.isArray(searchParams["createAt.start"])
    ? searchParams["createAt.start"][0]
    : searchParams["createAt.start"];
  const createAtEnd = Array.isArray(searchParams["createAt.end"])
    ? searchParams["createAt.end"][0]
    : searchParams["createAt.end"];
  const createAt_gt = createAtStart ? dayjs(createAtStart).toDate() : undefined;
  const createAt_lte = createAtEnd ? dayjs(createAtEnd).toDate() : undefined;
  let tags: string[] | undefined;
  if (typeof searchParams.tags === "string") {
    tags = searchParams.tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0);
  } else if (Array.isArray(searchParams.tags)) {
    tags = searchParams.tags.filter((tag): tag is string => typeof tag === "string");
  } else {
    tags = undefined;
  }
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !key.startsWith("createAt."),
    ),
  );
  return {
    offset,
    limit,
    sort: "-createAt", // 默认按创建时间逆序
    ...restParams,
    createAt_gt,
    createAt_lte,
    tags,
  };
};

async function MessageListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const messagesResp = await listMessagesAction(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: routes.apps.mpm.index.path,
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
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={messagesResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <MessageSearchBar />
          <MessageTable />
        </div>
        <DeleteMessageModal />
      </MessagesProvider>
    </div>
  );
}

export default MessageListPage;
