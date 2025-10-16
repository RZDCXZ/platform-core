import { isArray } from "lodash";
import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import type { ListLeadsQuery } from "@/features/website-content";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listLeadsAction } from "./action";
import { LeadsSearchBar } from "./leads-search";
import { LeadsTable } from "./leads-table";
import { LeadsProvider } from "./use-leads";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 订阅邮箱 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListLeadsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const timeRange = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !key.startsWith("createAt."),
    ),
  );
  const sort = isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return {
    offset,
    limit: limit || 20,
    ...restParams,
    ...timeRange,
    sort: (sort as ListLeadsQuery["sort"]) || "-createAt",
  };
};

async function LeadsPage(props: { searchParams: Promise<SearchParamsType> }) {
  const searchParams = await props.searchParams;
  const query = toQuery(searchParams);
  const leadsResp = await listLeadsAction(query);

  const pageIndex = searchParams.pageIndex ? Number(searchParams.pageIndex) : 0;
  const pageSize = searchParams.pageSize ? Number(searchParams.pageSize) : 20;
  const sorting = isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return (
    <LeadsProvider
      leads={leadsResp.data?.result || []}
      total={leadsResp.data?.total || 0}
      pageIndex={pageIndex}
      pageSize={pageSize}
      sorting={sorting}
    >
      <div className="flex h-[calc(100vh-112px)] flex-col gap-y-6 overflow-hidden">
        <PageTitle
          breadCrumbItems={[
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "订阅邮箱",
              active: true,
            },
          ]}
        />
        <div className="flex grow flex-col overflow-hidden">
          <LeadsSearchBar />
          <LeadsTable />
        </div>
      </div>
    </LeadsProvider>
  );
}

export default LeadsPage;
