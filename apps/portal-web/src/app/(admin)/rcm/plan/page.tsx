import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { ListPlansQuery, listPlans } from "@/features/plan";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { PlanTable } from "./plan-table";
import { PlanProvider } from "./use-plan";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 套餐管理 - Portal",
};
const toQuery = (searchParams: SearchParamsType): ListPlansQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset: offset,
    limit: limit,
    sort: "-createAt",
  };
};
export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const plansResp = await listPlans(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "套餐管理",
            active: true,
          },
        ]}
      />
      <PlanProvider
        plans={plansResp.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={plansResp.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <PlanTable />
        </div>
      </PlanProvider>
    </div>
  );
}

