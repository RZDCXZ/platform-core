import { isArray } from "lodash";
import { Metadata } from "next";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import {
  DeviceGenRecord,
  toDeviceGenRecord,
} from "@/features/device-gen-record";
import { DeviceMfr } from "@/features/device-mfr";
import { DeviceSeller } from "@/features/device-seller";
import { DeviceSeries } from "@/features/device-series";
import { Product } from "@/features/product";
import {
  listResourcePolicy,
  ResourcePolicyResourceType,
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
const resourceTypes: ResourcePolicyResourceType[] = [
  "DEVICE_MFR",
  "DEVICE_SELLER",
  "DEVICE_SERIES",
  "PRODUCT",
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

  let deviceGenRecords: DeviceGenRecord[];
  let total: number;

  const [mfrRes, sellerRes, seriesRes, productRes] = await Promise.all(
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

  if (!mfrs.length || !sellers.length || !series.length || !products.length) {
    deviceGenRecords = [];
    total = 0;
  } else {
    const mfrIds = mfrs.map((item) => item.id);
    const sellerIds = sellers.map((item) => item.id);
    const seriesIds = series.map((item) => item.id);
    const skus = products.map((item) => item.sku);

    const resourcePoliciesRes = await listResourcePolicy(
      toQuery(partner.id, searchParams, { mfrIds, sellerIds, seriesIds, skus }),
    );
    const { result, total: _total } = resourcePoliciesRes;
    deviceGenRecords = result.map((item) =>
      toDeviceGenRecord(item.deviceGenRecord as unknown as DeviceGenRecord),
    );
    total = _total;
  }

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
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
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
