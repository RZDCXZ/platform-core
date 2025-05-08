import {
  permissions,
  getPermissionsByRoles,
  checkPermission,
} from "./permission";
import { routes, findPermissionForPath } from "./route";

import type { PermissionCheckDto } from "./permission";

export {
  permissions,
  getPermissionsByRoles,
  routes,
  findPermissionForPath,
  checkPermission,
};
export type { PermissionCheckDto };
