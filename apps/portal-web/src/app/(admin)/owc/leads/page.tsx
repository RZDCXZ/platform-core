import { isArray } from "lodash";
import { Metadata } from "next";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listLeadsAction } from "./action";
import { toQuery } from "./helper";
import { LeadsSearchBar } from "./leads-search";
import { LeadsTable } from "./leads-table";
import { LeadsProvider } from "./use-leads";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "官网配置 - 订阅邮箱 - Portal",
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
      <ContentContainer
        className="overflow-hidden"
        pageTitle={{
          breadCrumbItems: [
            {
              label: "官网配置",
              path: routes.apps.owc.index.path,
            },
            {
              label: "订阅邮箱",
              active: true,
            },
          ],
        }}
      >
        <LeadsSearchBar />
        <LeadsTable />
      </ContentContainer>
    </LeadsProvider>
  );
}

export default LeadsPage;
