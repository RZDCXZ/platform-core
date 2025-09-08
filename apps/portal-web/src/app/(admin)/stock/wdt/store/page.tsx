import { PageContainer } from "@/components/page-container";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { getwdt, listResellersInPartners } from "./action";
import { CreateStoreDialog } from "./create-store-dialog";
import { DeleteStoreDialog } from "./delete-store-dialog";
import { StoreTable } from "./store-table";
import { StoreProvider, type ListStore } from "./use-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "旺店通委外序列 - 库存管理",
};

export default async function WdtStorePage() {
  const user = await getMyInfo();
  const { data: result } = await getwdt(user.scope);
  const storeList: ListStore[] = (
    result?.syncConfigWdtWeiWaiXuLie?.store || []
  ).map((item, index) => ({
    ...item,
    id: `${index}`,
  }));
  const id = result?.id || "";

  const resellersResp = await listResellersInPartners({
    scope: id,
  });
  const resellers = resellersResp.data?.result.map((item) => ({
    value: item.id,
    label: item.name,
  }));

  return (
    <PageContainer
      breadCrumbItems={[
        {
          label: "库存管理",
          path: routes.apps.stock.index.path,
        },
        {
          label: "「 旺店通委外序列 」 导入配置",
          path: routes.apps.stock.wdt.store.index.path,
        },
        {
          label: "店铺",
          active: true,
        },
      ]}

    >
      <div className="flex h-[calc(100vh-160px)] flex-col gap-y-4 overflow-hidden">
        <StoreProvider
          id={id}
          resellers={resellers ?? []}
          storeList={storeList}
        >
          <StoreTable />
          <DeleteStoreDialog />
          <CreateStoreDialog />
        </StoreProvider>
      </div>
    </PageContainer>
  );
}

