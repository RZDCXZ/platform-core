import { getwdt } from "@/app/(admin)/partner-profile/user-mgt/action";
import { listResellerByPartner } from "@/app/(admin)/partner-profile/wdt/action";
import { getLoginUserInfo } from "@/app/action";
import { PageTitle } from "@/components/page-title";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { AddStoreDialog } from "./add-store-dialog";
import { DeleteStoreDialog } from "./delete-store-dialog";
import { EditPortalStoreList } from "./edit-store";
import { EditPortalStoreListProvider, ListStore } from "./use-edit-store";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "编辑店铺管理 - Portal",
};

async function EditPortalStorelicationPage() {
  const { data: user = {} as User } = await getLoginUserInfo();
  const { data: result } = await getwdt(user.scope);
  const storeList: ListStore[] = (
    result?.syncConfigWdtWeiWaiXuLie?.store || []
  ).map((item, index) => ({
    ...item,
    id: `${index}`,
  }));
  const id = result?.id || "";
  // 经销商
  const { data: resultData = [] } = await listResellerByPartner({
    bu: result?.loginNsKey,
  });
  const resellers = resultData.map((item) => ({
    value: item.id,
    label: item.name,
  }));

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
            path: routes.apps.partnerProfile.wdt.store.index.path,
          },
          {
            label: "编辑",
            active: true,
          },
        ]}
      />

      <EditPortalStoreListProvider
        id={id}
        resellers={resellers}
        storeList={storeList}
      >
        <EditPortalStoreList />
        <DeleteStoreDialog />
        <AddStoreDialog />
      </EditPortalStoreListProvider>
    </div>
  );
}

export default EditPortalStorelicationPage;
