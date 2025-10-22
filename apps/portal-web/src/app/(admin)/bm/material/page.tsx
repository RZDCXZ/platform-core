import { isArray } from "lodash";

import { PageTitle } from "@/components/page-title";
import { listMaterials, type ListMaterialQuery } from "@/features/material";
import { listSuppliers } from "@/features/supplier";
import { parsePaginationParams } from "@/helpers/search";
import { routes } from "@/lib/route";
import type { SearchParamsType } from "@/types/search";

import BomDrawer from "./bom/bom-drawer";
import { DeleteMaterialModal } from "./delete-material-modal";
import { MaterialTable } from "./material-table";
import ResourceDrawer from "./resource/resource-drawer";
import { BomProvider } from "./use-bom";
import { MaterialProvider } from "./use-material";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "BOM 管理 - 物料列表 - Portal",
};

const toQuery = (searchParams: SearchParamsType): ListMaterialQuery => {
  const { limit, offset } = parsePaginationParams(searchParams);
  return {
    ...searchParams,
    offset: offset,
    limit: limit,
    sort: "-createAt",
    archived: false,
  };
};

export default async function Page(props: {
  searchParams: Promise<SearchParamsType>;
}) {
  const searchParams = await props.searchParams;

  const materialRes = await listMaterials(toQuery(searchParams));

  const suppliers = (await listSuppliers({sort: "-createAt", limit: 1000, count: false})).result ?? [];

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
      >
        <div className="flex grow flex-col gap-y-6 overflow-hidden">
          <MaterialTable />
          <BomProvider>
            <BomDrawer />
          </BomProvider>
          <ResourceDrawer />
        </div>
        <DeleteMaterialModal />
      </MaterialProvider>
    </div>
  );
}
