export interface PermissionCheckParams {
  requiredRoles: string[]; // 权限要求的角色
  userRoles: string[]; // 用户角色数组
  matchAll?: boolean; // 是否需要全部匹配，默认为 false：任意匹配即可
}

export const checkPermission = ({
  requiredRoles,
  userRoles,
  matchAll = false,
}: PermissionCheckParams): boolean => {
  if (requiredRoles.length === 0) {
    return true;
  }
  // 检查角色匹配
  const hasPermission = matchAll
    ? requiredRoles.every((role) => userRoles.includes(role))
    : requiredRoles.some((role) => userRoles.includes(role));

  return hasPermission;
};
