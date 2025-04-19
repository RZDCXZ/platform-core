import type { Reseller as BaseReseller } from '@haivivi/pms-sdk-ts-fetch';

import type { Reseller } from './types';

/**
 * 转换经销商
 * @param reseller - 经销商
 * @returns 经销商
 */
export function toReseller(reseller: BaseReseller): Reseller {
  return {
    name: reseller.name,
    description: reseller.description,
    bu: reseller.bu,
    lastOutboundTxn: reseller.lastOutboundTxn,
    lastOutboundQty: reseller.lastOutboundQty,
    lastOutboundAt: reseller.lastOutboundAt,
    totalOutboundQty: reseller.totalOutboundQty,
    id: reseller.id,
    createAt: reseller.createAt,
    updateAt: reseller.updateAt,
  };
}
