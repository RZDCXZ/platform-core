import { lodash } from "@repo/ts-utils/lodash";
import { type Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import type { listPodcastQuery } from "@/features/podcast";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { type SearchParamsType } from "@/types/search";

import { listPodcastsWithAccessPolicies, listAllTunedLlm } from "./action";
import { CreatePodcastModal } from "./create-podcast";
import { DeletePodcastModal } from "./delete-podcast";
import { PodcastSearchBar } from "./podcast-search";
import { PodcastShelf } from "./podcast-shelf";
import { PodcastTable } from "./podcast-table";
import { PodcastProvider } from "./use-podcast";

export const metadata: Metadata = {
  title: "播客编辑 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): listPodcastQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);

  // 处理 openTime 参数
  const openTimeStart = searchParams["openTime.start"] as string | undefined;
  const openTimeEnd = searchParams["openTime.end"] as string | undefined;

  // 构建查询对象，排除扁平的 openTime 键
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !key.startsWith("openTime."),
    ),
  );

  return {
    ...restParams,
    offset,
    limit,
    sort: "-createAt",
    // 只有当两个时间都存在时才添加 openTime
    ...(openTimeStart &&
      openTimeEnd && {
        openTime: {
          start: openTimeStart,
          end: openTimeEnd,
        },
      }),
  };
};

export default async function PodcastPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const currentTab = (searchParams.tab as string) || "base-info";

  const podcastRes = await listPodcastsWithAccessPolicies(
    toQuery(searchParams),
  );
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
            label: "播客编辑",
            active: true,
          },
        ]}
      />

      <PodcastProvider
        podcasts={podcastRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={podcastRes.data?.total || 0}
        tunedLlms={tunedLlms}
        currentTab={currentTab}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <PodcastSearchBar />
          <PodcastTable />
          <CreatePodcastModal />
          <DeletePodcastModal />
          <PodcastShelf />
        </div>
      </PodcastProvider>
    </div>
  );
}
