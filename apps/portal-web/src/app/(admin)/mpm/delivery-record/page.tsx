import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import type {
  DeliveryRecord,
  ListDeliveryRecordQuery,
} from "@/features/delivery-record";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listDeliveryRecordAction } from "./action";
import { DeliveryRecordTable } from "./delivery-record-table";
import { DeliveryRecordProvider } from "./use-delivery-record";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "消息与推送管理 - 投递记录 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListDeliveryRecordQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    // 目前给定一个默认排序 后期如果支持表格可以排序的话 把sort删掉
    sort: "-createAt",
  };
};

async function DeliveryRecordListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const deliveryRecordsResp = await listDeliveryRecordAction(
    toQuery(searchParams),
  );

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: routes.apps.mpm.index.path,
          },
          {
            label: "投递记录",
            active: true,
          },
        ]}
      />

      <DeliveryRecordProvider
        deliveryRecords={
          (deliveryRecordsResp.data?.result as DeliveryRecord[]) || []
        }
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={deliveryRecordsResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DeliveryRecordTable />
        </div>
      </DeliveryRecordProvider>
    </div>
  );
}

export default DeliveryRecordListPage;
