import { Subscription } from "../subscription";

import type { DeviceGiftCard } from "./type";
import type { DeviceGiftCard as BaseDeviceGiftCard } from "@haivivi/pal-sdk-ts-fetch";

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
    // SDK 类型定义为 string，但后端 autopopulate: true 实际返回对象
    subscription: deviceGiftCard.subscription as unknown as Subscription,
    id: deviceGiftCard.id,
    createAt: deviceGiftCard.createAt,
    updateAt: deviceGiftCard.updateAt,
    createBy: deviceGiftCard.createBy,
    updateBy: deviceGiftCard.updateBy,
  };
}
