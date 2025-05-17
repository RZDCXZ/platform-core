"use client";

import { Loading } from "@repo/ui/loading";
import { usePathname } from "next/navigation";
import { useMemo, useEffect, useState } from "react";

import Page403 from "@/app/403/page";
import { useAuthContext } from "@/contexts/auth";
import { findPermissionForPath } from "@/lib/route";

import type { ReactNode } from "react";

export function AccessControl({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state } = useAuthContext();
  const userPermissions = useMemo(
    () => state.user?.permissions || [],
    [state.user],
  );

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // 检查用户是否有权限访问当前页面
  const hasAccess = useMemo(() => {
    // 判断页面权限
    const requiredPermissions = findPermissionForPath(pathname) || [];
    if (requiredPermissions.length === 0) {
      return true;
    }

    // 检查用户是否有权限
    return requiredPermissions.some((role) => userPermissions.includes(role));
  }, [pathname, userPermissions]);

  // 如果组件还没有挂载，返回加载动画，避免水合错误
  if (!isMounted) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <Loading color="primary" size="lg" />
      </div>
    );
  }

  // 如果没有权限，渲染403页面
  if (!hasAccess) {
    return <Page403 />;
  }

  // 有权限时渲染子组件
  return <>{children}</>;
}
