import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "src/app/(admin)/action";

import { PageTitle } from "@/components/page-title";
import {
  DeviceMfr,
  DeviceSeller,
  listResourcePolicy,
  ResourcePolicyResourceType,
} from "@/features";
import { listGeneralCampaigns } from "@/features/general-campaign";
import { listGiftCards, suggestGiftCardTags } from "@/features/gift-card";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { GiftCardSearchForm } from "./gift-card-search-form";
import { GiftCardTable } from "./gift-card-table";
import { toQuery } from "./helper";
import { GiftCardProvider } from "./use-gift-card";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 设备礼品卡管理 - Portal",
};

const resourceTypes: ResourcePolicyResourceType[] = [
  "DEVICE_MFR",
  "DEVICE_SELLER",
];

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }
  const searchParams = await props.searchParams;

  const [mfrRes, sellerRes] = await Promise.all(
    resourceTypes.map(async (type) => {
      return (
        await listResourcePolicy({
          scopes: [`PARTNER:${partner?.id}`],
          resourceType: type,
          limit: 1000,
          populate: true,
        })
      ).result;
    }),
  );

  const mfrs = mfrRes
    .map((item) => item.deviceMfr)
    .filter(Boolean) as unknown as DeviceMfr[];
  const mfrIds = mfrs.map((item) => item.id);

  const sellers = sellerRes
    .map((item) => item.deviceSeller)
    .filter(Boolean) as unknown as DeviceSeller[];
  const sellerIds = sellers.map((item) => item.id);

  const giftCardsResp = await listGiftCards(
    toQuery(searchParams, { deviceMfrIds: mfrIds, deviceSellerIds: sellerIds }),
  );

  const generalCampaignResp = await listGeneralCampaigns({
    limit: 1000,
    count: false,
  });
  const tagResp = await suggestGiftCardTags();

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "通用礼品卡管理",
            active: true,
          },
        ]}
      />
      <GiftCardProvider
        generalCampaigns={generalCampaignResp.result ?? []}
        tags={tagResp || []}
        giftCards={giftCardsResp.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={giftCardsResp.total || 0}
        mfrs={mfrs}
        sellers={sellers}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <GiftCardSearchForm />
          <GiftCardTable />
        </div>
      </GiftCardProvider>
    </div>
  );
}
