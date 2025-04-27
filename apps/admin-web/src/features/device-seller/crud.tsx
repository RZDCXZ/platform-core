import { ListDeviceSellersRequest } from '@haivivi/pms-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pms } from 'src/services';

/**
 * 获取设备销售渠道列表
 * @param req 设备销售渠道列表请求参数
 * @returns [state, listDeviceSellers]
 */
export const useDeviceSellerList = (req: ListDeviceSellersRequest = {}) => {
  const [state, listDeviceSellers] = useQuery(pms.listDeviceSellers, req);
  return [state, listDeviceSellers] as const;
};

export const useDeviceSeller = (deviceSellerId: string) => {
  const [state, getDeviceSeller] = useQuery(pms.getDeviceSeller, { searchCriteria: deviceSellerId });
  return [state, getDeviceSeller] as const;
};
