import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import {
  DgcGenRecord,
  listDgcGenRecords,
  ListDgcGenRecordsQuery,
} from "@/features/dgc-gen-record";
import { parsePaginationParams, parseTimeRange } from "@/helpers/search";
import { routes } from "@/lib/route";
import { SearchParamsType } from "@/types/search";

import { DgcGenRecordTable } from "./dgc-gen-record-table";
import { DgcGenRecordSearchBar } from "./dgc-gen-recordl-search";
import { DgcGenRecordProvider } from "./use-dgc-gen-record";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "兑换卡管理 - 设备礼品卡生成记录 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListDgcGenRecordsQuery => {
  const { limit, offset } = parsePaginationParams({
    ...searchParams,
    pageSize: searchParams.pageSize || "10",
  });

  const timeParams = parseTimeRange(searchParams);
  const restParams = Object.fromEntries(
    Object.entries(searchParams).filter(
      ([key]) => !/(\.start|\.end)$/.test(key),
    ),
  );
  return {
    offset,
    limit,
    sort: "-createAt",
    ...restParams,
    ...timeParams,
  };
};

export default async function DgcGenRecordPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const dgcGenRecords = await listDgcGenRecords(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "兑换卡管理",
            path: routes.apps.rcm.index.path,
          },
          {
            label: "设备礼品卡生成记录",
            active: true,
          },
        ]}
      />
      <DgcGenRecordProvider
        dgcGenRecords={(dgcGenRecords.result as DgcGenRecord[]) || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={dgcGenRecords.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <DgcGenRecordSearchBar />
          <DgcGenRecordTable />
        </div>
      </DgcGenRecordProvider>
    </div>
  );
}
