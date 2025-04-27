import { IntersectionType, PickType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DeviceGiftCardDoc } from "../entities/device-gift-card.entity";

export class CreateDeviceGiftCardDto extends PickType(DeviceGiftCardDoc, [
  "code",
  "tags",
]) {
  /**
   * 促销Id
   */
  @IsNotEmpty()
  @IsMongoId()
  campaignId: string;
}

export class CreateDeviceGiftCardByGenDto extends IntersectionType(
  CreateDeviceGiftCardDto,
  PickType(DeviceGiftCardDoc, ["genRecordId", "expireAt"] as const),
) {}
