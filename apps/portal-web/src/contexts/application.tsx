"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthContext } from "@/contexts/auth";
import type { Partner } from "@/features/partner";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useToast } from "@/hooks/use-toast";
import { routes } from "@/lib/route";

interface IApplicationContextProps {
  children: React.ReactNode;
  name: string;
  permissions: string[];
  scope: string;
  avatar: string;
  darkLogo: string;
  lightLogo: string;
  partner: Partner | undefined;
}

const useHook = ({
  name,
  permissions,
  scope,
  avatar,
  darkLogo,
  lightLogo,
  partner,
}: Omit<IApplicationContextProps, "children">) => {
  const pathname = usePathname();
  const appKey = pathname?.split("/")[1] || "";
  const { logout } = useAuthContext();
  const router = useRouter();
  const toaster = useToast();

  // 检查 partner 是否存在，如果不存在则退出登录
  useEffect(() => {
    const handleLogout = async () => {
      await logout();
      router.push(routes.pages.auth.login);
      toaster.error("您所属的企业还不是该portal系统的合作伙伴，请联系管理员", {
        id: "partner-not-found", // 避免重复toast
      });
    };

    if (!partner && scope) {
      // 执行退出登录
      void handleLogout();
    }
  }, [partner, scope, logout, router, toaster]);

  return {
    application: { key: appKey },
    name,
    permissions,
    scope,
    avatar,
    darkLogo,
    lightLogo,
    partner,
  };
};

const [useApplicationContext, ApplicationContextProvider] =
  createHookedContext(useHook);

export { useApplicationContext, ApplicationContextProvider };
