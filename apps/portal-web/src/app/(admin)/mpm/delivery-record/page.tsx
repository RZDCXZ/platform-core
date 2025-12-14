import { isArray } from "lodash";

import { withKey } from "@/app/(admin)/mpm/utils";
import { PageTitle } from "@/components/page-title";
import type {
  DeliveryRecord,
  ListDeliveryRecordQuery,
} from "@/features/push/delivery-record";
import {
  parsePaginationParams,
  parseTimeRange,
  parseToArray,
} from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listDeliveryRecordAction } from "./action";
import { DeliveryRecordSearchBar } from "./delivery-record-search";
import { DeliveryRecordTable } from "./delivery-record-table";
import { DeliveryRecordProvider } from "./use-delivery-record";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "消息与推送管理 - 投递记录 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListDeliveryRecordQuery => {
  const { tags: _tags, ...rest } = searchParams;
  const { limit, offset } = parsePaginationParams(searchParams);
  const timeParams = parseTimeRange(searchParams);
  const tags = parseToArray(_tags);
  const restParams = Object.fromEntries(
    Object.entries(rest).filter(([k]) => !/(\.start|\.end)$/.test(k)),
  );

  return {
    ...restParams,
    offset,
    limit,
    ...timeParams,
    tags,
    // 目前给定一个默认排序 后期如果支持表格可以排序的话 把sort删掉
    sort: "-createAt",
  };
};

async function DeliveryRecordListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { key } = searchParams;
  const projectKey = Array.isArray(key) ? key[0] : key;

  const deliveryRecordsResp = await listDeliveryRecordAction({
    ...toQuery(searchParams),
    key: projectKey,
  });

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "消息与推送管理",
            path: withKey(routes.apps.mpm.index.path, projectKey),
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
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={deliveryRecordsResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DeliveryRecordSearchBar />
          <DeliveryRecordTable />
        </div>
      </DeliveryRecordProvider>
    </div>
  );
}

export default DeliveryRecordListPage;
