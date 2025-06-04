import { lodash } from "@repo/ts-utils/lodash";
import { notFound } from "next/navigation";

import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { PageTitle } from "@/components/page-title";
import type { ListResellerQuery } from "@/features/reseller";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listResellerByPartner } from "./action";
import { ResellerTable } from "./reseller-table";
import ResellerSearchBar from "./reseller.search";
import { ResellerProvider } from "./use-reseller";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "经销商 - Reseller",
};

const toQuery = (
  searchParams: SearchParamsType,
  bu: string,
): ListResellerQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
    bu,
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

  const resellersResp = await listResellerByPartner(
    toQuery(searchParams, partner.loginNsKey),
  );
  return (
    <div className="flex h-full flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "库存管理",
            active: true,
          },
          {
            label: "经销商管理",
            active: true,
          },
        ]}
        title="经销商管理"
      />
      <ResellerProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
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
