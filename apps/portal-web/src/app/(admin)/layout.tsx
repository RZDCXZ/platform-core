import { getBaseInfo, getLoginUserInfo, getPartnerByScope } from "@/app/action";
import defaultAvatar from "@/assets/images/avatars/default-avatar.png";
import darkLogo from "@/assets/images/logo/logo-blue.png";
import lightLogo from "@/assets/images/logo/logo-light.png";
import { SidebarProvider } from "@/components/ui/sidebar";
import { ApplicationContextProvider } from "@/contexts/application";
import { TopbarContextProvider } from "@/contexts/topbar";
import { getPermissionsByRoles } from "@/lib/route";

async function Layout({ children }: { children: React.ReactNode }) {
  const { data: myInfo } = await getLoginUserInfo();
  const { data: baseInfo } = await getBaseInfo();
  const { data: partner } = await getPartnerByScope(myInfo?.scope || "");

  return (
    <ApplicationContextProvider
      avatar={myInfo?.avatar || defaultAvatar.src}
      darkLogo={baseInfo?.logo || darkLogo.src}
      lightLogo={baseInfo?.logo || lightLogo.src}
      name={myInfo?.nickname || ""}
      partner={partner}
      permissions={getPermissionsByRoles(myInfo?.roles || [])}
      scope={myInfo?.scope || ""}
    >
      <TopbarContextProvider>
        <SidebarProvider className="h-svh">{children}</SidebarProvider>
      </TopbarContextProvider>
    </ApplicationContextProvider>
  );
}

export default Layout;
