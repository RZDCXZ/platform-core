import { PageTitle } from "@/components/page-title";
import { listDevice, type ListDeviceQuery } from "@/features/device";
import { parsePaginationParams } from "@/helpers/search";
import { type SearchParamsType } from "@/types/search";

import { SnTable } from "./sn-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SN 检索 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListDeviceQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
  };
};

async function SnListPage(props: {
  params: Promise<{ salesOrderNo: string }>;
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const params = await props.params;
  const { result, total } = await listDevice({
    salesOrderNo: [params.salesOrderNo],
    ...toQuery(searchParams),
  });

  const snList = result.map((device) => ({ sn: device.sn }));
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "订单号检索",
            active: true,
          },
        ]}
        title="订单号检索"
      />
      <SnTable
        snList={snList}
        order={params.salesOrderNo}
        pageIndex={Number(searchParams.pageIndex ?? 0)}
        pageSize={Number(searchParams.pageSize ?? 10)}
        total={total}
      />
    </div>
  );
}

export default SnListPage;
