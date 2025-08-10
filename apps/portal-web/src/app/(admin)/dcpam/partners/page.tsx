import { lodash } from "@repo/ts-utils/lodash";

import { listAllPartners } from "@/app/(admin)/dcpam/partners/action";
import { PartnerTable } from "@/app/(admin)/dcpam/partners/partner-table";
import PartnerSearchBar from "@/app/(admin)/dcpam/partners/partner.search";
import { PartnersProvider } from "@/app/(admin)/dcpam/partners/use-partners";
import { PageTitle } from "@/components/page-title";
import type { ListPartnerQuery } from "@/features/partner";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "企业访问权限管理 - Portal",
};
const toQuery = (searchParams: SearchParamsType): ListPartnerQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    ...searchParams,
  };
};

async function PartnerListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const partnersResp = await listAllPartners(toQuery(searchParams));
  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "企业访问权限管理",
            path: routes.apps.dcpam.index.path,
          },
          {
            label: "企业列表",
            active: true,
          },
        ]}
      />
      <PartnersProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partners={partnersResp.data?.result || []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={partnersResp.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <PartnerSearchBar />
          <PartnerTable />
        </div>
      </PartnersProvider>
    </div>
  );
}

export default PartnerListPage;
