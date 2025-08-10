import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import type { ListResellerByPolicyQuery } from "@/features/reseller";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listResellersInPartners } from "./action";
import { ResellerTable } from "./reseller-table";
import ResellerSearchBar from "./reseller.search";
import { ResellerProvider } from "./use-reseller";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "经销商 - Reseller",
};

const toQuery = (
  searchParams: SearchParamsType,
  scope: string,
): ListResellerByPolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    scope,
  };
};

async function ResellerListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  if (!partner) {
    return notFound();
  }

  const resellersResp = await listResellersInPartners(
    toQuery(searchParams, partner.id),
  );
  return (
    <div className="flex h-full flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "经销商管理",
            active: true,
          },
        ]}
      />
      <ResellerProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        resellers={resellersResp.data?.result || []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={resellersResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ResellerSearchBar />
          <ResellerTable />
        </div>
      </ResellerProvider>
    </div>
  );
}

export default ResellerListPage;
