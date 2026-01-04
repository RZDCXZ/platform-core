import { isArray } from "lodash";
import { notFound } from "next/navigation";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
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
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "同步 ERP 数据",
            active: true,
          },
        ],
      }}
    >
      <ErpSyncProvider
        erpSyncRecords={erpSyncRecordsResp.data?.result || []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partnerId={partner.id}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={erpSyncRecordsResp.data?.total || 0}
      >
        <ErpSyncTable />
      </ErpSyncProvider>
    </ContentContainer>
  );
}

export default ErpSyncPage;
