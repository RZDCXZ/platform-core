import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import type { ListErpSyncRecordQuery } from "@/features/erp-sync";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listErpSyncRecordByPartner } from "./action";
import { ErpSyncTable } from "./erp-sync-table";
import { ErpSyncProvider } from "./use-erp-sync";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "同步ERP数据 - ERP Sync",
};

const toQuery = (
  searchParams: SearchParamsType,
  partnerId: string,
): ListErpSyncRecordQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    partnerId,
  };
};

async function ErpSyncPage(props: { searchParams: Promise<SearchParamsType> }) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }

  const erpSyncRecordsResp = await listErpSyncRecordByPartner(
    toQuery(searchParams, partner.id),
  );

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "同步 ERP 数据",
            active: true,
          },
        ]}
      />

      <ErpSyncProvider
        erpSyncRecords={erpSyncRecordsResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partnerId={partner.id}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={erpSyncRecordsResp.data?.total || 0}
      >
        <ErpSyncTable />
      </ErpSyncProvider>
    </div>
  );
}

export default ErpSyncPage;
