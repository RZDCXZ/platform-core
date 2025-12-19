import { isArray } from "lodash";
import { Metadata } from "next";

import { PageTitle } from "@/components/page-title";
import { listDeviceSeries } from "@/features/device-series";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import DeviceSeriesSearchForm from "./device-series-search-form";
import { DeviceSeriesTable } from "./device-series-table";
import { toQuery } from "./helper";
import { DeviceSeriesProvider } from "./use-device-series";

export const metadata: Metadata = {
  title: "设备系列 - 企业访问权限管理 - Portal",
};

export default async function DeviceSeriesPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const deviceSeries = await listDeviceSeries(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "企业访问权限管理",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "设备系列",
            active: true,
          },
        ]}
      />
      <DeviceSeriesProvider
        deviceSeries={deviceSeries.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={deviceSeries.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DeviceSeriesSearchForm />
          <DeviceSeriesTable />
        </div>
      </DeviceSeriesProvider>
    </div>
  );
}
