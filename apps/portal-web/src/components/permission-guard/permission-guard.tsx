"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { useAuthContext } from "@/contexts/auth";
import { type PermissionCheckDto } from "@/lib/route";
import { checkPermission } from "@/lib/route/permission";

interface PermissionGuardProps
  extends Omit<PermissionCheckDto, "userPermissions"> {
  mode?: "redirect" | "hide"; // 权限不足时的处理方式
  children: React.ReactNode;
}

export function PermissionGuard({
  requiredPermissions,
  mode = "hide", // 默认使用重定向
  children,
  matchAll = false, // 是否需要全部匹配，默认为 false：任意匹配即可
}: PermissionGuardProps) {
  const {
    state: { user },
  } = useAuthContext();
  const router = useRouter();
  const [pass, setPass] = useState<boolean>(false);
  useEffect(() => {
    const hasPermission = checkPermission({
      requiredPermissions,
      userPermissions: user?.permissions || [],
      matchAll,
    });
    setPass(hasPermission);
  }, [matchAll, mode, requiredPermissions, router, user?.permissions]);

  if (!pass) {
    if (mode === "redirect") {
      router.push("/403");
    }
    if (mode === "hide") {
      return null;
    }
  }

  return <>{children}</>;
}

export default PermissionGuard;
