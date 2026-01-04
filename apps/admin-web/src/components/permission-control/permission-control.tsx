import { intersection, isEmpty } from "lodash";
import React, { useMemo } from "react";

import { useSession } from "src/features/session";

type PermissionControlProps = {
  requiredRoles: string[];
  children: React.ReactNode;
};
export const PermissionControl = ({ requiredRoles, children }: PermissionControlProps) => {
  let { user } = useSession();
  const hasPermission = useMemo(() => {
    const userRoles = user.roles || [];
    return !isEmpty(intersection(userRoles, requiredRoles));
  }, [requiredRoles, user.roles]);
  if (hasPermission) {
    return <>{children}</>;
  }
  return null;
};
