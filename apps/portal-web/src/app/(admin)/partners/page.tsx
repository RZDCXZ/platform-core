import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import type { ListPartnerQuery } from "@/features/partner";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listPartnerAction } from "./action";
import { PartnerTable } from "./partner-table";
import { PartnersProvider } from "./use-partners";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "合作伙伴 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListPartnerQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    offset,
    limit,
    sort: "-createAt",
    ...searchParams,
  };
};

async function PartnerListPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const partnersResp = await listPartnerAction(toQuery(searchParams));

  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "合作伙伴管理",
            active: true,
          },
        ],
      }}
    >
      <PartnersProvider
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        partners={partnersResp.data?.result || []}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={partnersResp.data?.total || 0}
      >
        <PartnerTable />
      </PartnersProvider>
    </ContentContainer>
  );
}

export default PartnerListPage;
