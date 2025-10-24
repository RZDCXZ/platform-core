import { isArray } from "lodash";

import { BomDrawer } from "@/app/(admin)/bm/components/bom/bom-drawer";
import { MaterialSearch } from "@/app/(admin)/bm/components/material-search";
import { MaterialTable } from "@/app/(admin)/bm/components/material-table";
import { ResourceDrawer } from "@/app/(admin)/bm/components/resource/resource-drawer";
import { BomProvider } from "@/app/(admin)/bm/components/use-bom";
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
  const { type: _type, supplierId, ...rest } = searchParams;
  const { limit, offset } = parsePaginationParams(searchParams);

  // 处理 type 参数（单选）
  const type = (Array.isArray(_type) ? _type[0] : _type) as
    | MaterialType
    | undefined;

  // 处理 supplierIds 参数（单选转数组）
  const supplierIds = supplierId
    ? [String(Array.isArray(supplierId) ? supplierId[0] : supplierId)]
    : undefined;

  return {
    ...rest,
    offset,
    limit,
    sort: "-createAt",
    archived: false,
    ...(type && { type }),
    ...(supplierIds && { supplierIds }),
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const materialRes = await listMaterials(toQuery(searchParams));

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
          <ResourceDrawer />
        </div>
      </MaterialProvider>
    </div>
  );
}
