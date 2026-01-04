import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listCampaigns } from "@/features/campaign";
import {
  listDeviceGiftCards,
  suggestDeviceGiftCardTags,
} from "@/features/device-gift-card";
import { listPlans } from "@/features/plan";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { DeviceGiftCardSearchForm } from "./device-gift-card-search-form";
import { DeviceGiftCardTable } from "./device-gift-card-table";
import { toQuery } from "./helper";
import { DeviceGiftCardProvider } from "./use-device-gift-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 设备礼品卡管理 - Portal",
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const [deviceGiftCardsResp, campaignResp, plansResp, tagResp] =
    await Promise.all([
      listDeviceGiftCards(toQuery(searchParams)),
      listCampaigns({ limit: 1000, count: false }),
      listPlans({
        limit: 1000,
        channels: ["DEVICE_GIFT_CARD"],
        sort: "-createAt",
      }),
      suggestDeviceGiftCardTags(),
    ]);

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "设备礼品卡管理",
            active: true,
          },
        ],
      }}
    >
      <DeviceGiftCardProvider
        campaigns={campaignResp.result ?? []}
        tags={tagResp || []}
        deviceGiftCards={deviceGiftCardsResp.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={deviceGiftCardsResp.total || 0}
        plans={plansResp.result ?? []}
      >
        <DeviceGiftCardSearchForm />
        <DeviceGiftCardTable />
      </DeviceGiftCardProvider>
    </ContentContainer>
  );
}
