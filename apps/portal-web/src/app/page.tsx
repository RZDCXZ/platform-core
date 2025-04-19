import { lodash } from '@repo/ts-utils/lodash';

import defaultAvatar from '@/assets/images/avatars/default-avatar.png';
import darkLogo from '@/assets/images/logo/logo-blue.png';
import lightLogo from '@/assets/images/logo/logo.svg';

import {
  getAd,
  getAppList,
  getBaseInfo,
  getLoginUserInfo,
  getMenu,
} from './action';
import { AdCard, AppListCard, Topbar, UserInfoCard } from './components';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: '首页 - Portal',
};

export default async function LandingPage() {
  const { data: baseInfo } = await getBaseInfo();
  const { data: myInfo } = await getLoginUserInfo();
  const { data: menu } = await getMenu();
  const { data: ad } = await getAd();
  const { data: appList } = await getAppList();

  const visibleApps = appList?.filter((app) => {
    if (!myInfo?.roles || !app.showInList) {
      return false;
    }
    return myInfo.roles.some((role) =>
      lodash.startsWith(role, `pt:${app.appPermId}`),
    );
  });

  return (
    <div className="min-h-screen bg-[#f2f5f8] dark:bg-[#14181c] ">
      <Topbar
        avatar={myInfo?.avatar || defaultAvatar.src}
        contactNum={baseInfo?.contactNum}
        darkLogo={baseInfo?.logo || darkLogo.src}
        lightLogo={baseInfo?.logo || (lightLogo as string)}
        menuItems={menu?.items || []}
        name={myInfo?.nickname || ''}
        scope={myInfo?.scope || ''}
      />
      <div className="container py-20 gap-6 grid grid-cols-1">
        <div className="gap-6 grid grid-cols-1 lg:grid-cols-12">
          <UserInfoCard
            avatar={myInfo?.avatar || defaultAvatar.src}
            canEdit
            className="lg:col-span-5 h-full"
            name={myInfo?.nickname || ''}
            scope={myInfo?.scope || ''}
            welcome={baseInfo?.welcomeMessage || '您好，欢迎使用 portal'}
          />
          {ad?.images.length ? (
            <AdCard className="lg:col-span-7 h-[200px]" images={ad.images} />
          ) : null}
        </div>
        <AppListCard apps={visibleApps || []} />
      </div>
    </div>
  );
}
