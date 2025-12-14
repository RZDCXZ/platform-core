import { PageTitle } from "@/components/page-title";
import {
  listGeneralCampaigns,
  suggestGeneralCampaignGtmLabels,
} from "@/features/general-campaign";
import { listPlans } from "@/features/plan";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { GeneralCampaignSearchForm } from "./general-campaign-search-form";
import { GeneralCampaignTable } from "./general-campaign-table";
import { toQuery } from "./helper";
import { GeneralCampaignProvider } from "./use-general-campaign";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 通用礼品卡促销 - Portal",
};

async function GeneralCampaignListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  // 获取数据
  const [generalCampaignsResp, plansResp, labelsResp] = await Promise.all([
    listGeneralCampaigns(toQuery(searchParams)),
    listPlans({
      limit: 1000,
      channels: ["GIFT_CARD"],
      sort: "-createAt",
    }),
    suggestGeneralCampaignGtmLabels(),
  ]);

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          { label: "兑换卡管理", path: routes.apps.rcm.index.path },
          { label: "通用礼品卡促销", active: true },
        ]}
      />

      <GeneralCampaignProvider
        generalCampaigns={generalCampaignsResp.result || []}
        plans={plansResp.result || []}
        labels={labelsResp || []}
        total={generalCampaignsResp.total || 0}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          Array.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <GeneralCampaignSearchForm />
          <GeneralCampaignTable />
        </div>
      </GeneralCampaignProvider>
    </div>
  );
}

export default GeneralCampaignListPage;
