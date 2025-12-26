import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "src/app/(admin)/action";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import {
  DeviceMfr,
  DeviceSeller,
  listResourcePolicy,
  ResourcePolicyResourceType,
} from "@/features";
import {
  type GicGenRecord,
  ListGicGenRecordsQuery,
} from "@/features/gic-gen-record";
import { listPlans } from "@/features/plan";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { listGicGenRecordsAction } from "./action";
import { GicGenRecordSearchBar } from "./gic-gen-record-search";
import { GicGenRecordTable } from "./gic-gen-record-table";
import { GicGenRecordProvider } from "./use-gic-gen-record";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 通用礼品卡生成记录 - Portal",
};

const resourceTypes: ResourcePolicyResourceType[] = [
  "DEVICE_MFR",
  "DEVICE_SELLER",
];

const toQuery = (
  searchParams: SearchParamsType,
  defaults: {
    deviceSellerIds: string[];
    deviceMfrIds: string[];
  },
): ListGicGenRecordsQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
  });
  const { deviceSellerId, deviceMfrId, ...rest } = searchParams;
  const { deviceMfrIds, deviceSellerIds } = defaults;
  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(rest).filter(([key]) => !/(\.start|\.end)$/.test(key)),
  );
  const { sort } = restParams;
  return {
    ...restParams,
    ...timeParams,
    offset,
    limit: limit ?? 20,
    sort: sort
      ? ((isArray(sort) ? sort[0] : sort) as ListGicGenRecordsQuery["sort"])
      : "-createAt",
    deviceMfrId: deviceMfrId
      ? isArray(deviceMfrId)
        ? deviceMfrId
        : [deviceMfrId]
      : deviceMfrIds,
    deviceSellerId: deviceSellerId
      ? isArray(deviceSellerId)
        ? deviceSellerId
        : [deviceSellerId]
      : deviceSellerIds,
  };
};

export default async function GicGenRecordPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }
  const searchParams = await props.searchParams;

  let gicGenRecords: GicGenRecord[];
  let total: number;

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

  const sellers = sellerRes
    .map((item) => item.deviceSeller)
    .filter(Boolean) as unknown as DeviceSeller[];

  const plansResp = await listPlans({
    limit: 1000,
    channels: ["GIFT_CARD"],
    sort: "-createAt",
  });

  if (!mfrs.length || !sellers.length) {
    gicGenRecords = [];
    total = 0;
  } else {
    const mfrIds = mfrs.map((item) => item.id);
    const sellerIds = sellers.map((item) => item.id);
    const gicGenRecordsResp = await listGicGenRecordsAction(
      toQuery(searchParams, {
        deviceMfrIds: mfrIds,
        deviceSellerIds: sellerIds,
      }),
    );
    gicGenRecords = gicGenRecordsResp.result;
    total = gicGenRecordsResp.total;
  }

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
            label: "通用礼品卡生成记录",
            active: true,
          },
        ],
      }}
    >
      <GicGenRecordProvider
        gicGenRecords={gicGenRecords}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={total}
        mfrs={mfrs}
        sellers={sellers}
        plans={plansResp.result ?? []}
      >
        <GicGenRecordSearchBar />
        <GicGenRecordTable />
      </GicGenRecordProvider>
    </ContentContainer>
  );
}
