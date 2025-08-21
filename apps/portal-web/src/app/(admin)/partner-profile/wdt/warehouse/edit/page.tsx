import { getwdt } from "@/app/(admin)/partner-profile/user-mgt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { AddWarehouseDialog } from "./add-warehouse-dialog";
import { DeleteWarehouseDialog } from "./delete-warehouse-dialog";
import { EditPortalWarehouseList } from "./edit-warehouse";
import {
  EditPortalWarehouseListProvider,
  ListWarehouse,
} from "./use-edit-warehouse";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑仓库管理 - Portal",
};

async function EditPortalWarehouselicationPage() {
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getwdt(user.scope);

  const warehouseList: ListWarehouse[] = (
    result?.syncConfigWdtWeiWaiXuLie?.warehouse || []
  ).map((item, index) => ({
    ...item,
    id: `${index}`,
  }));

  const id = result?.id || "";
  return (
    <div className="flex h-[calc(100vh-104px)] flex-col gap-y-4 overflow-hidden">
      <PageTitle
        breadCrumbItems={[
          {
            label: "我的企业",
            path: routes.apps.partnerProfile.info.path,
          },
          {
            label: "旺店通委外序列",
            path: routes.apps.partnerProfile.wdt.warehouse.index.path,
          },
          {
            label: "编辑",
            active: true,
          },
        ]}
      />

      <EditPortalWarehouseListProvider id={id} warehouseList={warehouseList}>
        <EditPortalWarehouseList />
        <DeleteWarehouseDialog />
        <AddWarehouseDialog />
      </EditPortalWarehouseListProvider>
    </div>
  );
}

export default EditPortalWarehouselicationPage;
