import { PageTitle } from "@/components/page-title";
import { listCampaigns, type ListCampaignQuery } from "@/features/campaign";
import { listPlans } from "@/features/plan";
import { parsePaginationParams, parseToArray } from "@/helpers/search";
import { routes } from "@/lib/route";

import { CampaignSearchForm } from "./campaign-search-form";
import { CampaignTable } from "./campaign-table";
import { CreateCampaignModal } from "./create-campaign";
import { CampaignProvider } from "./use-campaign";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 设备礼品卡促销 - Portal",
};

type SearchParamsType = Record<string, string | string[] | undefined>;

const toQuery = (searchParams: SearchParamsType): ListCampaignQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const sort = Array.isArray(searchParams.sort)
    ? searchParams.sort[0]
    : searchParams.sort;

  return {
    offset,
    limit,
    sort: (sort || "-createAt") as ListCampaignQuery["sort"],
    name_like: searchParams.name as string | undefined,
    "freePlan.id": searchParams.planId as string | undefined,
    gtmLabels: parseToArray(searchParams.gtmLabels),
  };
};

async function CampaignListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  // 获取数据
  const [campaignsResp, plansResp] = await Promise.all([
    listCampaigns(toQuery(searchParams)),
    listPlans({
      limit: 1000,
      channels: ["DEVICE_GIFT_CARD"],
      sort: "-createAt",
    }),
  ]);

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          { label: "兑换卡管理", path: routes.apps.rcm.index.path },
          { label: "设备礼品卡促销", active: true },
        ]}
      />

      <CampaignProvider
        campaigns={campaignsResp.result || []}
        plans={plansResp.result || []}
        total={campaignsResp.total || 0}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          Array.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <CampaignSearchForm />
          <CampaignTable />
        </div>
        <CreateCampaignModal />
      </CampaignProvider>
    </div>
  );
}

export default CampaignListPage;
