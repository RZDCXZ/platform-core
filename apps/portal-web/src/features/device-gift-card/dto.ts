import type { DeviceGiftCard as BaseDeviceGiftCard } from '@haivivi/pal-sdk-ts-fetch';

import type { DeviceGiftCard } from './type';

export function toDeviceGiftCard(
  deviceGiftCard: BaseDeviceGiftCard,
): DeviceGiftCard {
  return {
    campaign: deviceGiftCard.campaign,
    code: deviceGiftCard.code,
    expireAt: deviceGiftCard.expireAt,
    tags: deviceGiftCard.tags,
    useAt: deviceGiftCard.useAt,
    uid: deviceGiftCard.uid,
    userScope: deviceGiftCard.userScope,
    sn: deviceGiftCard.sn,
    virtualDevice: deviceGiftCard.virtualDevice,
    orders: deviceGiftCard.orders,
    genRecordId: deviceGiftCard.genRecordId,
    subscription: deviceGiftCard.subscription,
    id: deviceGiftCard.id,
    createAt: deviceGiftCard.createAt,
    updateAt: deviceGiftCard.updateAt,
    createBy: deviceGiftCard.createBy,
    updateBy: deviceGiftCard.updateBy,
  };
}
