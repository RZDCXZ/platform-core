import { ContentContainer } from "@/app/(admin)/(layout)/slots/content-container";
import { getMyInfo } from "@/features/auth";
import { routes } from "@/lib/route";

import { getwdt } from "./action";
import { WdtWarehouseListProvider, ListWarehouse } from "./use-warehouse";
import { WdtWarehouseTable } from "./warehouse-table";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "仓库管理 - Warehouse",
};

async function WdtWarehouselicationPage() {
  const user = await getMyInfo();
  const { data: result } = await getwdt(user.scope);

  const warehouseList: ListWarehouse[] = (
    result?.syncConfigWdtWeiWaiXuLie?.warehouse || []
  ).map((item, index) => ({
    ...item,
    id: `${index}`,
  }));

  const id = result?.id || "";

  return (
    <ContentContainer
      className="overflow-hidden"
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
            label: "仓库",
            active: true,
          },
        ],
      }}
    >
      <WdtWarehouseListProvider id={id} warehouseList={warehouseList}>
        <WdtWarehouseTable />
      </WdtWarehouseListProvider>
    </ContentContainer>
  );
}

export default WdtWarehouselicationPage;
