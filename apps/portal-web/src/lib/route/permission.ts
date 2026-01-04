// 定义权限标识
import { aiotPermissionRoles, aiotPermissions } from "./modules/aiot";
import { apcPermissions, apcPermissionRoles } from "./modules/apc";
import { bmPermissions, bmPermissionRoles } from "./modules/bm";
import { cdccPermissions, cdccPermissionRoles } from "./modules/cdcc";
import { cfPermissions, cfPermissionRoles } from "./modules/cf";
import { cpbPermissions, cpbPermissionRoles } from "./modules/cpb";
import { dcaPermissions, dcaPermissionRoles } from "./modules/dca";
import { dcePermissions, dcePermissionRoles } from "./modules/dce";
import { dcpamPermissions, dcpamPermissionRoles } from "./modules/dcpam";
import { dcpsPermissions, dcpsPermissionRoles } from "./modules/dcps";
import { dlmPermissions, dlmPermissionRoles } from "./modules/dlm";
import { dsppmPermissions, dsppmPermissionRoles } from "./modules/dsppm";
import { erpSyncPermissions, erpSyncPermissionRoles } from "./modules/erp-sync";
import { mmPermissions, mmPermissionRoles } from "./modules/mm";
import { mpmPermissions, mpmPermissionRoles } from "./modules/mpm";
import { owcPermissions, owcPermissionRoles } from "./modules/owc";
import { partnerPermissions, partnerPermissionRoles } from "./modules/partner";
import {
  partnerProfilePermissions,
  partnerProfilePermissionRoles,
} from "./modules/partner-profile";
import {
  portalWebsiteConfigPermissions,
  portalWebsiteConfigPermissionRoles,
} from "./modules/portal-website-config";
import { rcmPermissions, rcmPermissionRoles } from "./modules/rcm";
import {
  resellerPermissions,
  resellerPermissionRoles,
} from "./modules/reseller";
import {
  resourcePermissions,
  resourcePermissionRoles,
  resourceLabelsPermissions,
  resourceLabelsPermissionRoles,
} from "./modules/resource";
import { rpcPermissions, rpcPermissionRoles } from "./modules/rpc";
import { snPermissions, snPermissionRoles } from "./modules/sn-lookup";
import { stockPermissions, stockPermissionRoles } from "./modules/stock";
import { wdtPermissions, wdtPermissionRoles } from "./modules/wdt";

export const permissions = {
  // Portal 配置
  portalWebsiteConfig: portalWebsiteConfigPermissions,
  // cdcc 角色数字内容配置
  cdcc: cdccPermissions,
  // dce 数字内容编辑
  dce: dcePermissions,
  dsppm: dsppmPermissions,
  // 企业访问权限管理
  dcpam: dcpamPermissions,
  // 数字内容企业自管理
  dcps: dcpsPermissions,
  // 企业档案
  partnerProfile: partnerProfilePermissions,
  // 合作伙伴
  partner: partnerPermissions,
  resource: resourcePermissions,
  resourceLabels: resourceLabelsPermissions,
  reseller: resellerPermissions,
  erpSync: erpSyncPermissions,
  wdt: wdtPermissions,
  sn: snPermissions,
  stock: stockPermissions,
  dca: dcaPermissions,
  dlm: dlmPermissions,
  // 资源访问策略配置
  rpc: rpcPermissions,
  // 访问策略配置
  apc: apcPermissions,
  // 消息与推送管理
  mpm: mpmPermissions,
  // 官网配置
  owc: owcPermissions,
  // 曲库
  mm: mmPermissions,
  // 角色活跃度看板
  cpb: cpbPermissions,
  // BOM 管理
  bm: bmPermissions,
  // 用户反馈
  cf: cfPermissions,
  // 兑换卡管理
  rcm: rcmPermissions,
  // AIoT
  aiot: aiotPermissions,
};

// 定义权限所需的角色
const permissionRoles: Record<string, string[]> = {
  ...portalWebsiteConfigPermissionRoles,
  ...cdccPermissionRoles,
  ...dcePermissionRoles,
  ...dsppmPermissionRoles,
  ...dcpamPermissionRoles,
  ...dcpsPermissionRoles,
  ...partnerProfilePermissionRoles,
  ...partnerPermissionRoles,
  ...resourcePermissionRoles,
  ...resourceLabelsPermissionRoles,
  ...resellerPermissionRoles,
  ...erpSyncPermissionRoles,
  ...wdtPermissionRoles,
  ...snPermissionRoles,
  ...stockPermissionRoles,
  ...dcaPermissionRoles,
  ...dlmPermissionRoles,
  ...rpcPermissionRoles,
  ...apcPermissionRoles,
  ...mpmPermissionRoles,
  ...owcPermissionRoles,
  ...mmPermissionRoles,
  ...cpbPermissionRoles,
  ...bmPermissionRoles,
  ...cfPermissionRoles,
  ...rcmPermissionRoles,
  ...aiotPermissionRoles,
};

//角色
export const superAdminRoles = ["pt:hvv:admin"];

// 工具函数：根据角色列表获取权限列表
export function getPermissionsByRoles(roles: string[]): string[] {
  const permissionsSet = new Set<string>();

  // 超级管理员直接拥有所有权限
  if (roles.some((role) => superAdminRoles.includes(role))) {
    return Object.keys(permissionRoles);
  }

  for (const [permission, requiredRoles] of Object.entries(permissionRoles)) {
    if (roles.some((role) => requiredRoles.includes(role))) {
      permissionsSet.add(permission);
    }
  }

  return Array.from(permissionsSet);
}

export interface PermissionCheckDto {
  requiredPermissions: string[]; // 权限要求的权限数组
  userPermissions: string[]; // 用户权限数组
  matchAll?: boolean; // 是否需要全部匹配，默认为 false：任意匹配即可
}
// 工具函数，判断用户是否拥有权限
export const checkPermission = ({
  requiredPermissions,
  userPermissions,
  matchAll = false,
}: PermissionCheckDto): boolean => {
  // 如果用户是超级管理员，直接返回 true
  if (
    userPermissions &&
    userPermissions.some((role) => superAdminRoles.includes(role))
  ) {
    return true;
  }
  if (!requiredPermissions) {
    return false; // 如果没有要求的权限，默认不通过
  }

  if (!requiredPermissions || requiredPermissions.length === 0) {
    return true; // 如果没有要求的权限，默认通过
  }

  // 检查权限匹配
  const hasPermission = matchAll
    ? requiredPermissions.every((permission) =>
        userPermissions.includes(permission),
      )
    : requiredPermissions.some((permission) =>
        userPermissions.includes(permission),
      );

  return hasPermission;
};
