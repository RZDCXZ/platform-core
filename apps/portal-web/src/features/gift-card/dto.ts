import type { GiftCard } from "./type";
import type { GiftCard as BaseGiftCard } from "@haivivi/pal-sdk-ts-fetch";

export function toGiftCard(
  giftCard: BaseGiftCard,
): GiftCard {
  return {
    generalCampaign: giftCard.generalCampaign,
    code: giftCard.code,
    expireAt: giftCard.expireAt,
    tags: giftCard.tags,
    useAt: giftCard.useAt,
    uid: giftCard.uid,
    userScope: giftCard.userScope,
    orders: giftCard.orders,
    genRecordId: giftCard.genRecordId,
    subscription: giftCard.subscription,
    id: giftCard.id,
    createAt: giftCard.createAt,
    updateAt: giftCard.updateAt,
    createBy: giftCard.createBy,
    updateBy: giftCard.updateBy,
  };
}
