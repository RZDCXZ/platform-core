import Link from "next/link";

import { getGearIdBySn, listLogsAction } from "@/app/(admin)/sn-lookup/action";
import { LogFilter } from "@/app/(admin)/sn-lookup/components/log-filter";
import { LogTable } from "@/app/(admin)/sn-lookup/components/log-table";
import { toLogQuery } from "@/app/(admin)/sn-lookup/helper";
import { LogProvider } from "@/app/(admin)/sn-lookup/use-log";
import { PageTitle } from "@/components/page-title";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { settings } from "@/config";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

async function SnLogPage(props: {
  params: Promise<{ salesOrderNo: string; sn: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { data: gearId } = await getGearIdBySn(params.sn);
  const { data: { deviceLogs, localDateTime } = { deviceLogs: [] } } =
    await listLogsAction({
      ...toLogQuery(searchParams, {
        gearId: gearId
      }),
      sn: params.sn,
    });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "SN 检索",
            path: routes.apps.snLookup.sn.index.path,
          },
          {
            label: `设备 ${params.sn.slice(-6)}`,
            path: routes.apps.snLookup.sn.baseInfo.path(params.sn),
          },
          {
            label: "日志",
            active: true,
          },
        ]}
      />

      <div className="flex min-h-0 flex-1 flex-col gap-y-6">
        <Tabs
          defaultValue="logs"
          className="bg-card !h-10 !min-h-10 flex-shrink-0 justify-center overflow-hidden rounded-lg !border !px-4 shadow-sm"
        >
          <TabsList className="bg-card !p-0">
            <TabsTrigger
              value="base-info"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link
                href={routes.apps.snLookup.order.sn.baseInfo.path(
                  params.salesOrderNo,
                  params.sn,
                )}
              >
                基本信息
              </Link>
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              日志
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <LogProvider
          adminWebEndpoint={settings.adminWeb.endpoint}
          gearId={gearId}
          localDateTime={localDateTime}
          deviceLogs={deviceLogs}
        >
          <div className="flex min-h-0 flex-1 flex-col gap-y-6">
            <LogFilter />
            <LogTable />
          </div>
        </LogProvider>
      </div>
    </div>
  );
}

export default SnLogPage;
