import { lodash } from "@repo/ts-utils/lodash";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import { DeviceMfr, DeviceSeller } from "@/features/device";
import { listDeviceGenRecords } from "@/features/device-gen-record";
import { DeviceSeries } from "@/features/device-series";
import { Product } from "@/features/product";
import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { toQuery } from "./helper";
import ProductionSearchBar from "./production-search";
import { ProductionTable } from "./production-table";
import { ProductionProvider } from "./use-production";

export const metadata: Metadata = {
  title: "生产管理 - 设备入网管理 - Portal",
};
const resourceTypes = [
  PolicyResourceTypeEnum.DEVICE_MFR,
  PolicyResourceTypeEnum.DEVICE_SELLER,
  PolicyResourceTypeEnum.DEVICE_SERIES,
  PolicyResourceTypeEnum.PRODUCT,
];

function extractResources<T, K extends keyof T>(
  items: T[],
  key: K,
): NonNullable<T[K]>[] {
  return items.map((item) => item[key]).filter(Boolean) as NonNullable<T[K]>[];
}

export default async function ProductPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }

  const [mfrRes, sellerRes, seriesRes, productRes] = await Promise.all(
    resourceTypes.map(async (type) => {
      return (
        await listResourcePolicy({
          scopes: [`${PolicyScopeLevelEnum.PARTNER}:${partner?.id}`],
          resourceType: type,
          limit: 1000,
          populate: true,
        })
      ).result;
    }),
  );
  const mfrs = extractResources(mfrRes, "deviceMfr") as unknown as DeviceMfr[];
  const sellers = extractResources(
    sellerRes,
    "deviceSeller",
  ) as unknown as DeviceSeller[];
  const series = extractResources(
    seriesRes,
    "deviceSeries",
  ) as unknown as DeviceSeries[];
  const products = extractResources(
    productRes,
    "product",
  ) as unknown as Product[];

  const mfrIds = mfrs.map((item) => item.id);
  const sellerIds = sellers.map((item) => item.id);
  const seriesIds = series.map((item) => item.id);
  const skus = products.map((item) => item.sku);

  const deviceGenRecordsRes = await listDeviceGenRecords(
    toQuery(searchParams, { mfrIds, sellerIds, seriesIds, skus }),
  );
  const { result: deviceGenRecords, total } = deviceGenRecordsRes;

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "设备入网管理",
            path: routes.apps.dlm.index.path,
          },
          {
            label: "生产管理",
            active: true,
          },
        ]}
      />
      <ProductionProvider
        mfrs={mfrs}
        sellers={sellers}
        series={series}
        products={products}
        deviceGenRecords={deviceGenRecords}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={total}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ProductionSearchBar />
          <ProductionTable />
        </div>
      </ProductionProvider>
    </div>
  );
}
