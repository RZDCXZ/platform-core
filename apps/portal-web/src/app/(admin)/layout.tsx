import { getBaseInfo, getLoginUserInfo, getPartnerByScope } from "@/app/action";
import defaultAvatar from "@/assets/images/avatars/default-avatar.png";
import darkLogo from "@/assets/images/logo/logo-blue.png";
import lightLogo from "@/assets/images/logo/logo.svg";
import { ApplicationContextProvider } from "@/contexts/application";
import { LayoutContextProvider } from "@/contexts/layout";
import { getPermissionsByRoles } from "@/lib/route";

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Allowing any type for children prop as it can be any React node
async function Layout({ children }: { children: any }) {
  const { data: myInfo } = await getLoginUserInfo();
  const { data: baseInfo } = await getBaseInfo();
  const { data: partner } = await getPartnerByScope(myInfo?.scope || "");

  return (
    <LayoutContextProvider>
      <ApplicationContextProvider
        avatar={myInfo?.avatar || defaultAvatar.src}
        darkLogo={baseInfo?.logo || darkLogo.src}
        lightLogo={baseInfo?.logo || (lightLogo as string)}
        name={myInfo?.nickname || ""}
        partner={partner}
        permissions={getPermissionsByRoles(
          myInfo?.roles || [],)}
        scope={myInfo?.scope || ""}
      >
        {children}
      </ApplicationContextProvider>
    </LayoutContextProvider>
  );
}

export default Layout;
