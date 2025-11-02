import { isArray } from "lodash";
import { redirect } from "next/navigation";

import { BomDrawer } from "@/app/(admin)/bm/components/bom/bom-drawer";
import { MaterialSearch } from "@/app/(admin)/bm/components/material-search";
import { MaterialTable } from "@/app/(admin)/bm/components/material-table";
import { ResourceDrawer } from "@/app/(admin)/bm/components/resource/resource-drawer";
import { BomProvider } from "@/app/(admin)/bm/components/use-bom";
import { ResourceProvider } from "@/app/(admin)/bm/components/use-resource";
import { MaterialProvider } from "@/app/(admin)/bm/context";
import { PageTitle } from "@/components/page-title";
import {
  listMaterials,
  type ListMaterialQuery,
  type MaterialType,
} from "@/features/material";
import { listSuppliers } from "@/features/supplier";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BOM 管理 - 物料列表 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListMaterialQuery => {
  const { type, supplierId, ...rest } = searchParams;
  const { limit, offset } = parsePaginationParams(searchParams);

  // 处理 supplierIds 参数（单选转数组）
  const supplierIds = supplierId ? [String(supplierId)] : undefined;

  return {
    ...rest,
    offset,
    limit,
    sort: "-createAt",
    archived: false,
    ...(type && { type: type as MaterialType }),
    ...(supplierIds && { supplierIds }),
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const materialRes = await listMaterials(toQuery(searchParams));

  // 检查是否为页码过大导致的无数据，若是则重定向到上一页
  const currentPageIndex = Number(searchParams.pageIndex) || 0;
  if (
    materialRes.result.length === 0 &&
    currentPageIndex > 0
  ) {
    const newSearchParams = new URLSearchParams();
    Object.entries(searchParams).forEach(([key, value]) => {
      if (key !== "pageIndex" && value) {
        newSearchParams.append(key, String(value));
      }
    });
    // 跳转到上一页
    const previousPageIndex = currentPageIndex - 1;
    if (previousPageIndex > 0) {
      newSearchParams.append("pageIndex", String(previousPageIndex));
    }
    redirect(`${routes.apps.bm.material.path}?${newSearchParams.toString()}`);
  }

  const suppliers =
    (await listSuppliers({ sort: "-createAt", limit: 1000, count: false }))
      .result ?? [];

  const boms  =
    (await listMaterials({sort: "-createAt", limit: 1000, count: false}))
      .result ?? [];

  return (
    <div className="flex h-[calc(100vh-124px)] flex-col gap-y-6 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "BOM 管理",
            path: routes.apps.bm.index.path,
          },
          {
            label: "物料列表",
            active: true,
          },
        ]}
      />

      <MaterialProvider
        materials={materialRes.result ?? []}
        pageIndex={searchParams.pageIndex ? Number(searchParams.pageIndex) : 0}
        pageSize={searchParams.pageSize ? Number(searchParams.pageSize) : 20}
        sorting={
          isArray(searchParams.sort) ? searchParams.sort[0] : searchParams.sort
        }
        total={materialRes.total || 0}
        suppliers={suppliers}
        archived={false}
        boms={boms}
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <MaterialSearch />
          <MaterialTable basePath="/bm/material" showActions={true} />
          <BomProvider>
            <BomDrawer />
          </BomProvider>
          <ResourceProvider>
            <ResourceDrawer />
          </ResourceProvider>
        </div>
      </MaterialProvider>
    </div>
  );
}
