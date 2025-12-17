import { GiftCard, GiftCardCreateType } from "./type";

import type { GiftCard as BaseGiftCard } from "@haivivi/pal-sdk-ts-fetch";

const GiftCardText: Record<GiftCardCreateType, string> = {
  SINGLE: "单条创建",
  BATCH: "批量创建",
};

export function toGiftCard(giftCard: BaseGiftCard): GiftCard {
  return {
    generalCampaign: giftCard.generalCampaign,
    isActive: giftCard.isActive,
    id: giftCard.id,
    code: giftCard.code,
    expireAt: giftCard.expireAt,
    tags: giftCard.tags,
    useAt: giftCard.useAt,
    uid: giftCard.uid,
    userScope: giftCard.userScope,
    orders: giftCard.orders,
    genRecordId: giftCard.genRecordId,
    subscription: giftCard.subscription,
    createAt: giftCard.createAt,
    updateAt: giftCard.updateAt,
    createBy: giftCard.createBy,
    updateBy: giftCard.updateBy,
    deleteAt: giftCard.deleteAt,
    deleteBy: giftCard.deleteBy,
    deviceMfrId: giftCard.deviceMfrId,
    deviceSellerId: giftCard.deviceSellerId,
    week: giftCard.week,
    createType: giftCard.genRecordId
      ? GiftCardCreateType.BATCH
      : GiftCardCreateType.SINGLE,
  };
}

export const toGiftCardText = (createType: GiftCardCreateType) =>
  GiftCardText[createType];
