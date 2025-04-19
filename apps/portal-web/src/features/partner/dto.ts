import type { Partner as BasePartner } from '@haivivi/portal-sdk-ts-fetch';

import type { Partner } from './types';

/**
 * 转换用户
 * @param user - 用户
 * @returns 用户
 */
export function toPartner(partner: BasePartner): Partner {
  return {
    id: partner.id,
    name: partner.name,
    loginEmailDomain: partner.loginEmailDomain,
    loginNsKey: partner.loginNsKey,
    acl: {
      roles: partner.acl?.roles?.filter((role) => role.startsWith('pt:')) || [], // filter all roles not starting with pt:
      namespaces: partner.acl?.namespaces,
      products: partner.acl?.products,
    },
    fullName: partner.fullName,
    usciCode: partner.usciCode,
    contactName: partner.contactName,
    contactNum: partner.contactNum,
    licensePic: partner.licensePic,
    createAt: partner.createAt,
    updateAt: partner.updateAt,
    syncConfigWdtWeiWaiXuLie: partner.syncConfigWdtWeiWaiXuLie,
  };
}
