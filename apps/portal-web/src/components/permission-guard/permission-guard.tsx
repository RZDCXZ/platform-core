"use client";

import { useEffect, useState } from "react";

import { useRouter } from "next/navigation";

import { useAuthContext } from "@/contexts/auth";

import type { PermissionCheckParams } from "./helper";
import { checkPermission } from "./helper";

interface PermissionGuardProps
  extends Omit<PermissionCheckParams, "userRoles"> {
  mode?: "redirect" | "hide"; // 权限不足时的处理方式
  children: React.ReactNode;
}

export function PermissionGuard({
  requiredRoles,
  matchAll = false,
  mode = "hide", // 默认使用重定向
  children,
}: PermissionGuardProps) {
  const {
    state: { user },
  } = useAuthContext();
  const router = useRouter();
  const [pass, setPass] = useState<boolean>(false);

  useEffect(() => {
    const hasPermission = checkPermission({
      requiredRoles,
      userRoles: user?.roles || [],
      matchAll,
    });
    setPass(hasPermission);
  }, [matchAll, mode, requiredRoles, router, user?.roles]);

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
