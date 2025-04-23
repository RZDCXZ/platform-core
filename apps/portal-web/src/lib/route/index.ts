import { permissions, getPermissionsByRoles, checkPermission } from './permission';
import type { PermissionCheckDto } from './permission';
import { routes, findPermissionForPath } from './route';

export { permissions, getPermissionsByRoles, routes, findPermissionForPath, checkPermission };
export type { PermissionCheckDto };