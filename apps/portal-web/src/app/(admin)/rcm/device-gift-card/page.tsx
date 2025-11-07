import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listCampaigns } from "@/features/campaign";
import { listDeviceGiftCards, ListDeviceGiftCardsQuery, suggestDeviceGiftCardTags } from "@/features/device-gift-card";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { DeviceGiftCardSearchForm } from "./device-gift-card-search-form";
import { DeviceGiftCardTable } from "./device-gift-card-table";
import { DeviceGiftCardProvider } from "./use-device-gift-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 设备礼品卡管理 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListDeviceGiftCardsQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );
  return {
    ...searchParams,
    _offset: offset,
    _limit: limit,
    _sort: "-createAt",
    ...timeParams,
    ...restParams,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const deviceGiftCardsResp = await listDeviceGiftCards(toQuery(searchParams));
  const campaignResp = await listCampaigns({ limit: 1000, count: false });
  const tagResp = await suggestDeviceGiftCardTags();

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "设备礼品卡管理",
            active: true,
          },
        ]}
      />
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
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DeviceGiftCardSearchForm />
          <DeviceGiftCardTable />
        </div>
      </DeviceGiftCardProvider>
    </div>
  );
}
