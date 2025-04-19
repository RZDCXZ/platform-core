import type { DeviceSeller as BaseDeviceSeller } from '@haivivi/pms-sdk-ts-fetch';

import type { DeviceSeller } from './types';

/**
 * 转换销售渠道
 * @param deviceSeller - 后端 deviceSeller
 * @returns 前端 deviceSeller
 */
export function toDeviceSeller(deviceSeller: BaseDeviceSeller): DeviceSeller {
  return {
    sellerName: deviceSeller.sellerName,
    sellerNo: deviceSeller.sellerNo,
    id: deviceSeller.id,
    createAt: deviceSeller.createAt,
    updateAt: deviceSeller.updateAt,
  };
}
