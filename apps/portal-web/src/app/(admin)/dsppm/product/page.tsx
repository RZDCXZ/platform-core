import { isArray } from "lodash";

import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getPartnerByCurrentUser } from "@/app/(admin)/action";
import { type ListProductByPolicyQuery } from "@/features/product";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import { listProductsInPartners } from "./action";
import ProductSearchBar from "./product-search";
import { ProductTable } from "./product-table";
import { ProductProvider } from "./use-product";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "产品信息 - 产品参数管理 - Portal",
};

const toQuery = (
  scope: string[],
  searchParams: SearchParamsType,
): ListProductByPolicyQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);

  return {
    ...searchParams,
    offset,
    limit,
    scope,
    sort: "-createAt",
  };
};

export default async function ProductPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const { data: partner } = await getPartnerByCurrentUser();
  const productRes = await listProductsInPartners(
    toQuery([partner?.id || ""], searchParams),
  );
  return (
    <ContentContainer
      className="overflow-hidden"
      pageTitle={{
        breadCrumbItems: [
          {
            label: "产品参数管理",
            path: routes.apps.dsppm.index.path,
          },
          {
            label: "产品信息",
            active: true,
          },
        ],
      }}
    >
      <ProductProvider
        products={productRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={productRes.data?.total || 0}
      >
        <div className="flex min-h-0 grow flex-col gap-y-6">
          <ProductSearchBar />
          <ProductTable />
        </div>
      </ProductProvider>
    </ContentContainer>
  );
}
