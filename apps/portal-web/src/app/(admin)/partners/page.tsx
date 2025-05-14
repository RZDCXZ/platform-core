import { lodash } from "@repo/ts-utils/lodash";

import { PageContainer } from "@/components/page-container";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listAllPartners } from "./action";
import { PartnerTable } from "./partner-table";
import { PartnersProvider } from "./use-partners";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "合作伙伴 - Portal",
};

const toQuery = (searchParams: SearchParamsType) => {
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
          label: "合作伙伴管理",
          active: true,
        },
      ]}
      title="合作伙伴管理"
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
        <PartnerTable />
      </PartnersProvider>
    </PageContainer>
  );
}

export default PartnerListPage;
