"use client";

import { useRouter } from "next/navigation";

import { usePermission } from "@/hooks/use-permission";

interface PermissionGuardProps {
  requiredPermissions: string[];
  matchAll?: boolean;
  mode?: "redirect" | "hide"; // 权限不足时的处理方式
  children: React.ReactNode;
}

export function PermissionGuard({
  requiredPermissions,
  mode = "hide", // 默认使用重定向
  children,
  matchAll = false, // 是否需要全部匹配，默认为 false：任意匹配即可
}: PermissionGuardProps) {
  const router = useRouter();
  const { hasPermission } = usePermission({
    requiredPermissions,
    matchAll,
  });

  if (!hasPermission) {
    if (mode === "redirect") {
      router.push("/403");
      return null;
    }
    if (mode === "hide") {
      return null;
    }
  }

  return <>{children}</>;
}

export default PermissionGuard;
