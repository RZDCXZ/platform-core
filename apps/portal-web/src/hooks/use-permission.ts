"use client";

import { useMemo } from "react";

import { useAuthContext } from "@/contexts/auth";
import { checkPermission } from "@/lib/route/permission";

interface UsePermissionOptions {
  requiredPermissions: string[];
  matchAll?: boolean;
}

/**
 * Hook for checking user permissions
 * @param options - Permission check options
 * @returns Object containing permission state
 */
export function usePermission({
  requiredPermissions,
  matchAll = false,
}: UsePermissionOptions) {
  const {
    state: { user },
  } = useAuthContext();

  const hasPermission = useMemo(() => {
    const userPermissions = user?.permissions ?? [];
    return checkPermission({
      requiredPermissions,
      userPermissions,
      matchAll,
    });
  }, [user?.permissions, requiredPermissions, matchAll]);

  return {
    hasPermission,
  };
}
