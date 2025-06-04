import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import type { ListResourceQuery } from "@/features/resource";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listAllResource, listAllResourceLabel } from "./action";
import { ResourceTable } from "./resource-table";
import ResourceSearchBar from "./resource.search";
import { ResourceProvider } from "./use-resource";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "资源管理 - Portal",
};
const toQuery = (
  searchParams: SearchParamsType,
  partnerId: string,
): ListResourceQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    partnerId,
    // eslint-disable-next-line no-nested-ternary -- 默认排序
    sort: searchParams.sort
      ? lodash.isArray(searchParams.sort)
        ? (searchParams.sort[0] as ListResourceQuery["sort"])
        : (searchParams.sort as ListResourceQuery["sort"])
      : "-createAt",
  };
};

async function ResourceListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: resultData } = await getPartnerByCurrentUser();
  if (!resultData) {
    return notFound();
  }
  const resourceResp = await listAllResource(
    toQuery(searchParams, resultData.id),
  );
  const { data: labels = [] } = await listAllResourceLabel({
    partnerId: resultData.id,
  });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "资源管理",
            active: true,
          },
          {
            label: "所有资源",
            active: true,
          },
        ]}
        title="所有资源"
      />

      <ResourceProvider
        labels={labels}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        partnerId={resultData.id || ""}
        resource={resourceResp.data?.result || []}
        sorting={
          // eslint-disable-next-line no-nested-ternary -- 默认排序
          searchParams.sort
            ? lodash.isArray(searchParams.sort)
              ? (searchParams.sort[0] as ListResourceQuery["sort"])
              : (searchParams.sort as ListResourceQuery["sort"])
            : "-createAt"
        }
        total={resourceResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ResourceSearchBar />
          <ResourceTable />
        </div>
      </ResourceProvider>
    </div>
  );
}

export default ResourceListPage;
