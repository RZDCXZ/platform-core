import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import type { ListResourceQuery } from "@/features/resource";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listAllResource, listAllResourceLabel } from "./action";
import { ResourcePageContent } from "./resource-page-content";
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
  const paramsWithDefault = {
    ...searchParams,
    pageSize: searchParams.pageSize ? searchParams.pageSize : "50",
  };
  const { limit, offset } = parsePaginationParams(paramsWithDefault);

  return {
    offset,
    limit,
    ...searchParams,
    partnerId,

    sort: searchParams.sort
      ? isArray(searchParams.sort)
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
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "资源管理",
            path: routes.apps.resource.index.path,
          },
          {
            label: "所有资源",
            active: true,
          },
        ],
      }}
    >
      <ResourceProvider
        labels={labels}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 50}
        partnerId={resultData.id || ""}
        resource={resourceResp.data?.result || []}
        sorting={
          searchParams.sort
            ? isArray(searchParams.sort)
              ? (searchParams.sort[0] as ListResourceQuery["sort"])
              : (searchParams.sort as ListResourceQuery["sort"])
            : "-createAt"
        }
        total={resourceResp.data?.total || 0}
      >
        <ResourceSearchBar />
        <ResourcePageContent view={searchParams.view as string} />
      </ResourceProvider>
    </ContentContainer>
  );
}

export default ResourceListPage;
