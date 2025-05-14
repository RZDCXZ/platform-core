import { lodash } from "@repo/ts-utils/lodash";

import { PageContainer } from "@/components/page-container";
import type { ListPartnerQuery } from "@/features/partner";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listAllPartners } from "./action";
import { PartnerTable } from "./partner-table";
import PartnerSearchBar from "./partner.search";
import { PartnersProvider } from "./use-partners";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "数字内容企业访问权限管理 - Portal",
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
    <PageContainer
      breadCrumbItems={[
        {
          label: "数字内容企业访问权限管理",
          active: true,
        },
        {
          label: "企业列表",
          active: true,
        },
      ]}
      title="企业列表"
    >
      <PartnersProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        partners={partnersResp.data?.result || []}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={partnersResp.data?.total || 0}
      >
        <PartnerSearchBar />
        <PartnerTable />
      </PartnersProvider>
    </PageContainer>
  );
}

export default PartnerListPage;
