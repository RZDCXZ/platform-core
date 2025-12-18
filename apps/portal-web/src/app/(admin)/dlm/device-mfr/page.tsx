import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import type { ListDeviceMfrQuery } from "@/features/device-mfr";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listManufacturers } from "./action";
import { DeviceMfrSearchForm } from "./device-mfr-search-form";
import { DeviceMfrTable } from "./device-mfr-table";
import { DeviceMfrProvider } from "./use-device-mfr";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "制造商 - Manufacturer",
};

const toQuery = (searchParams: SearchParamsType): ListDeviceMfrQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    sort: "-createAt",
  };
};

async function ManufacturerListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const manufacturersResp = await listManufacturers(toQuery(searchParams));
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6">
      <PageTitle
        breadCrumbItems={[
          {
            label: "设备入网管理",
            path: routes.apps.dlm.index.path,
          },
          {
            label: "制造商管理",
            active: true,
          },
        ]}
      />
      <DeviceMfrProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        manufacturers={manufacturersResp.data?.result || []}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={manufacturersResp.data?.total || 0}
      >
        <div className="flex min-h-0 grow flex-col gap-y-6">
          <DeviceMfrSearchForm />
          <DeviceMfrTable />
        </div>
      </DeviceMfrProvider>
    </div>
  );
}

export default ManufacturerListPage;

