import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { getwdt, listResellersInPartners } from "./action";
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

  // 获取有 resource policy 的经销商 ID 列表
  const resellerIdsWithPolicy = new Set(
    resellersResp.data?.result.map((item) => item.id) || [],
  );

  // 过滤店铺列表，只保留属于有 resource policy 的经销商的店铺
  const filteredStoreList = storeList.filter((store) =>
    resellerIdsWithPolicy.has(store.reseller),
  );

  return (
    <ContentContainer
      pageTitle={{
        breadCrumbItems: [
          {
            label: "库存管理",
            path: routes.apps.stock.index.path,
          },
          {
            label: "「 旺店通委外序列 」 导入配置",
            active: true,
          },
          {
            label: "店铺",
            active: true,
          },
        ],
      }}
    >
      <StoreProvider
        id={id}
        resellers={resellers ?? []}
        storeList={filteredStoreList}
      >
        <StoreTable />
      </StoreProvider>
    </ContentContainer>
  );
}
