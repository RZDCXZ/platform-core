import { lodash } from "@repo/ts-utils/lodash";
import type { Metadata } from "next";

import { ProductTable } from "./product-table";
import ProductSearchBar from "./product-search";
import { ProductProvider } from "./use-product";
import { PageTitle } from "@/components/page-title";

import { parsePaginationParams } from "@/helpers/search";
import type { SearchParamsType } from "@/types/search";
import { ListProductQuery } from "@/features/product";
import { listProductsAction } from "./action";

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

export default async function ProductPage({
  searchParams,
}: {
  searchParams: SearchParamsType;
}) {
  const productRes = await listProductsAction(toQuery(searchParams));

  return (
    <div className="h-[calc(100vh-104px)] overflow-hidden flex flex-col gap-y-4">
      <PageTitle
        breadCrumbItems={[
          { label: "产品参数管理", active: true },
          { label: "产品信息", active: true },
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
        <div className="flex flex-col flex-grow overflow-hidden gap-y-4">
          <ProductSearchBar />
          <ProductTable />
        </div>
      </ProductProvider>
    </div>
  );
}
