import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { listDeviceSellers } from "@/features";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import DeviceSellerSearchBar from "./device-seller-search";
import { DeviceSellerTable } from "./device-seller-table";
import { DeviceSellerProvider } from "./use-device-sellers";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "销售渠道 - 合作伙伴管理 - Portal",
};

export default async function DeviceSellerPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { limit, offset } = parsePaginationParams(searchParams);

  const response = await listDeviceSellers({
    ...searchParams,
    offset,
    limit,
    sort: "-createAt", // 默认按创建时间倒序
  });

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "合作伙伴管理",
            path: routes.apps.partner.index.path,
          },
          {
            label: "销售渠道",
            path: routes.apps.partner.deviceSellers.path,
            active: true,
          },
        ],
      }}
    >
      <DeviceSellerProvider
        deviceSellers={response.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        total={response.total || 0}
      >
        <DeviceSellerSearchBar />
        <DeviceSellerTable />
      </DeviceSellerProvider>
    </ContentContainer>
  );
}
