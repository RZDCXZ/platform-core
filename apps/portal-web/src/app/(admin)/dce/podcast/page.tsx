import { lodash } from "@repo/ts-utils/lodash";
import { type Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import type { listPodcastQuery } from "@/features/podcast";
import { routes } from "@/lib/route";
import { type SearchParamsType } from "@/types/search";

import { listAllPodcasts, listAllTunedLlm } from "./action";
import { CreatePodcastModal } from "./create-podcast";
import { DeletePodcastModal } from "./delete-podcast";
import { PodcastTable } from "./podcast-table";
import { PodcastProvider } from "./use-podcast";

export const metadata: Metadata = {
  title: "播客编辑 - 数字内容编辑 - Portal",
};

const toQuery = (searchParams: SearchParamsType): listPodcastQuery => {
  const pageIndex = Number(searchParams.pageIndex) || 0;
  const pageSize = Number(searchParams.pageSize) || 10;
  const limit = pageSize;
  const offset = pageIndex * pageSize;
  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function PodcastPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const currentTab = (searchParams.tab as string) || "base-info";

  const podcastRes = await listAllPodcasts(toQuery(searchParams));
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
          <PodcastTable />
          <CreatePodcastModal />
          <DeletePodcastModal />
        </div>
      </PodcastProvider>
    </div>
  );
}
