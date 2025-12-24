import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { listResourceLabel } from "@/features/resource-label/service";
import type { ListResourceLabelQuery } from "@/features/resource-label/types";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { ResourceLabelTable } from "./resource-label-table";
import { ResourceLabelProvider } from "./use-resource-label";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "资源标签 - 资源管理 - Portal",
};

const toQuery = (
  partnerId: string,
  searchParams: SearchParamsType,
): ListResourceLabelQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);

  return {
    ...searchParams,
    offset,
    limit,
    partnerId,
    sort: "-createAt",
  };
};

export default async function ResourceLabelsPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();

  const resourceLabelsRes = await listResourceLabel(
    toQuery(partner?.id || "", searchParams),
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
            label: "资源标签",
            active: true,
          },
        ],
      }}
    >
      <ResourceLabelProvider
        resourceLabels={resourceLabelsRes.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        total={resourceLabelsRes.total || 0}
        partnerId={partner?.id || ""}
      >
        <ResourceLabelTable />
      </ResourceLabelProvider>
    </ContentContainer>
  );
}
