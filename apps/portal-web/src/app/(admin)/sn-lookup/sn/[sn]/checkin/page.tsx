import Link from "next/link";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import {
  getGearIdBySn,
  listGearCheckInRecordsAction,
} from "@/app/(admin)/sn-lookup/action";
import { GearCheckInRecordsTable } from "@/app/(admin)/sn-lookup/components/gear-checkin-records-table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SN 检索 - 设备打卡记录 - Portal",
};

async function SnCheckInPage(props: {
  params: Promise<{ sn: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const params = await props.params;
  const searchParams = await props.searchParams;
  const { data: gearId } = await getGearIdBySn(params.sn);

  const { limit, offset } = parsePaginationParams(searchParams);
  const pageIndex = Number(searchParams.pageIndex ?? 0);
  const pageSize = Number(searchParams.pageSize ?? 20);

  const { data: { result: checkInRecords, total } = { result: [], total: 0 } } =
    gearId
      ? await listGearCheckInRecordsAction(gearId, {
        limit,
        offset,
      })
      : { data: { result: [], total: 0 } };

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "SN 检索",
            path: routes.apps.snLookup.sn.index.path,
          },
          {
            label: `设备 ${params.sn.slice(-6)}`,
            path: routes.apps.snLookup.sn.baseInfo.path(params.sn),
          },
          {
            label: "设备打卡记录",
            active: true,
          },
        ],
      }}
    >
      <div className="flex min-h-0 flex-1 flex-col gap-y-6">
        <Tabs
          defaultValue="checkin"
          className="bg-card !h-10 !min-h-10 flex-shrink-0 justify-center overflow-hidden rounded-lg !border !px-4 shadow-sm"
        >
          <TabsList className="bg-card !p-0">
            <TabsTrigger
              value="base-info"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link href={routes.apps.snLookup.sn.baseInfo.path(params.sn)}>
                基本信息
              </Link>
            </TabsTrigger>
            <TabsTrigger
              value="checkin"
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              设备打卡记录
            </TabsTrigger>
            <TabsTrigger
              value="logs"
              asChild
              className="!bg-card data-[state=active]:border-b-primary data-[state=active]:text-primary text-foreground/60 border-b-3 h-10 cursor-pointer px-4 text-sm !shadow-none"
            >
              <Link href={routes.apps.snLookup.sn.log.path(params.sn)}>
                日志
              </Link>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <GearCheckInRecordsTable
          data={checkInRecords || []}
          total={total}
          pageSize={pageSize}
          pageIndex={pageIndex}
        />
      </div>
    </ContentContainer>
  );
}

export default SnCheckInPage;
