import { startsWith } from "lodash";

import defaultAvatar from "@/assets/images/avatars/default-avatar.png";
import darkLogo from "@/assets/images/logo/logo-blue.png";
import lightLogo from "@/assets/images/logo/logo.svg";
import { getMyInfo } from "@/features/auth";
import { superAdminRoles } from "@/lib/route/permission";

import { getAd, getAppList, getBaseInfo, getMenu } from "./action";
import { AdCard, AppListCard, Topbar, UserInfoCard } from "./components";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "首页 - Portal",
};

export default async function LandingPage() {
  const { data: baseInfo } = await getBaseInfo();
  const myInfo = await getMyInfo();
  const { data: menu } = await getMenu();
  const { data: ad } = await getAd();
  const { data: appList } = await getAppList();

  const visibleApps = appList?.filter((app) => {
    if (!myInfo?.roles || !app.showInList) {
      return false;
    }
    // 超级管理员直接可见所有 app
    if (myInfo.roles.some((role) => superAdminRoles.includes(role))) {
      return true;
    }
    return myInfo.roles.some((role) => startsWith(role, `pt:${app.appPermId}`));
  });

  return (
    <div className="bg-background min-h-screen">
      <Topbar
        avatar={myInfo?.avatar || defaultAvatar.src}
        contactNum={baseInfo?.contactNum}
        darkLogo={baseInfo?.logo || darkLogo.src}
        lightLogo={baseInfo?.logo || (lightLogo as string)}
        menuItems={menu?.items || []}
        name={myInfo?.nickname || ""}
        scope={myInfo?.scope || ""}
      />
      <div className="container grid grid-cols-1 gap-6 py-20">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <UserInfoCard
            avatar={myInfo?.avatar || defaultAvatar.src}
            canEdit
            className="h-full lg:col-span-5"
            name={myInfo?.nickname || ""}
            scope={myInfo?.scope || ""}
            welcome={baseInfo?.welcomeMessage || "您好，欢迎使用 portal"}
          />
          {ad?.images.length ? (
            <AdCard className="h-[200px] lg:col-span-7" images={ad.images} />
          ) : null}
        </div>
        <AppListCard apps={visibleApps || []} />
      </div>
    </div>
  );
}
