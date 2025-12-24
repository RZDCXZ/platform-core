import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import {
  listAllResource,
  listAllResourceLabel,
} from "@/app/(admin)/resources/action";
import { ResourcePageContent } from "@/app/(admin)/resources/resource-page-content";
import { ResourceProvider } from "@/app/(admin)/resources/use-resource";
import type { ListResourceQuery } from "@/features/resource";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import ResourceSearchBar from "./resource.search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "按标签分类 - 资源管理 - Portal",
};

const toQuery = (
  searchParams: SearchParamsType,
  partnerId: string,
  labelId: string,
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
    labelIds: [labelId],
    sort: searchParams.sort
      ? isArray(searchParams.sort)
        ? (searchParams.sort[0] as ListResourceQuery["sort"])
        : (searchParams.sort as ListResourceQuery["sort"])
      : "-createAt",
  };
};

async function ResourceByLabelPage(props: {
  params: Promise<{ labelId: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { data: resultData } = await getPartnerByCurrentUser();

  if (!resultData) {
    return notFound();
  }

  // 获取所有标签用于查找当前标签名称
  const { data: labels = [] } = await listAllResourceLabel({
    partnerId: resultData.id,
  });

  // 查找当前标签
  const currentLabel = labels.find((label) => label.id === params.labelId);
  if (!currentLabel) {
    return notFound();
  }

  // 获取标签下的资源
  const resourceResp = await listAllResource(
    toQuery(searchParams, resultData.id, params.labelId),
  );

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
            label: "按标签分类",
          },
          {
            label: currentLabel.name,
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
        initialLabelId={params.labelId}
      >
        <ResourceSearchBar />
        <ResourcePageContent view={searchParams.view as string} />
      </ResourceProvider>
    </ContentContainer>
  );
}

export default ResourceByLabelPage;
