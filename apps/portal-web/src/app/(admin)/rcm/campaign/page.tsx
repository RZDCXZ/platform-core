import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listCampaigns, suggestGtmLabels } from "@/features/campaign";
import { listPlans } from "@/features/plan";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { CampaignSearchForm } from "./campaign-search-form";
import { CampaignTable } from "./campaign-table";
import { CreateCampaignModal } from "./create-campaign";
import { toQuery } from "./helper";
import { CampaignProvider } from "./use-campaign";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 设备礼品卡促销 - Portal",
};

async function CampaignListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  // 获取数据
  const [campaignsResp, plansResp, labelsResp] = await Promise.all([
    listCampaigns(toQuery(searchParams)),
    listPlans({
      limit: 1000,
      channels: ["DEVICE_GIFT_CARD"],
      sort: "-createAt",
    }),
    suggestGtmLabels(),
  ]);

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          { label: "兑换卡管理", path: routes.apps.rcm.index.path },
          { label: "设备礼品卡促销", active: true },
        ],
      }}
    >
      <CampaignProvider
        campaigns={campaignsResp.result || []}
        plans={plansResp.result || []}
        labels={labelsResp || []}
        total={campaignsResp.total || 0}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          Array.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
      >
        <CampaignSearchForm />
        <CampaignTable />
        <CreateCampaignModal />
      </CampaignProvider>
    </ContentContainer>
  );
}

export default CampaignListPage;
