import { lodash } from "@repo/ts-utils/lodash";

import { PageTitle } from "@/components/page-title";
import { type ListProductQuery } from "@/features/product";
import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";

import { listProductsAction } from "./action";
import ProductSearchBar from "./product-search";
import { ProductTable } from "./product-table";
import { ProductProvider } from "./use-product";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "产品信息 - 产品参数管理 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListProductQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);

  return {
    ...searchParams,
    offset,
    limit,
    sort: "-createAt",
  };
};

export default async function ProductPage(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;
  const productRes = await listProductsAction(toQuery(searchParams));

  return (
    <div className="flex h-[calc(100vh-104px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "产品参数管理",
            active: true,
          },
          {
            label: "产品信息1",
            active: true,
          },
        ]}
        title="产品信息"
      />

      <ProductProvider
        products={productRes.data?.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 10}
        sorting={
          lodash.isArray(searchParams.sort)
            ? searchParams.sort[0]
            : searchParams.sort
        }
        total={productRes.data?.total || 0}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <ProductSearchBar />
          <ProductTable />
        </div>
      </ProductProvider>
    </div>
  );
}
