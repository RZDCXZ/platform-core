import { ApiProperty, IntersectionType, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { GiftCardDoc } from "../entities/gift-card.entity";

export class CreateGiftCardDto extends PickType(GiftCardDoc, [
  "code",
  "tags",
  "deviceSellerId",
  "deviceMfrId",
  "isActive",
  "week",
]) {
  /**
   * 促销Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "generalCampaignId" })
  @ApiProperty({ name: "generalCampaignId" })
  generalCampaign: string;
}

export class CreateGiftCardByGenDto extends IntersectionType(
  CreateGiftCardDto,
  PickType(GiftCardDoc, ["genRecordId", "expireAt"] as const),
) {}
