import { ListDeviceGiftCardsRequest } from '@haivivi/pal-sdk-ts';

import { useQuery } from 'src/lib/react-api';
import { pal } from 'src/services';

/**
 * 获取设备礼品卡列表
 * @param req 设备礼品卡请求参数
 * @returns [state, listDeviceGiftCards]
 */
export const useDeviceGiftCardsList = (req: ListDeviceGiftCardsRequest = {}) => {
  const [state, listDeviceGiftCards] = useQuery(pal.listDeviceGiftCards, req);
  return [state, listDeviceGiftCards] as const;
};

/**
 * 获取设备礼品卡详情
 * @param deviceGiftCardId 设备礼品卡ID
 * @returns
 */
export const useDeviceGiftCard = (deviceGiftCardId: string) => {
  const [state, getDeviceGiftCard] = useQuery(pal.getDeviceGiftCard, { deviceGiftCardId });
  return [state, getDeviceGiftCard] as const;
};

/**
 * Api Error
 */
export const deviceGiftCardApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DUPLICATE: {
    code: 'code已存在，请重新输入',
  },
};
