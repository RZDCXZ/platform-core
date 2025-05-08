import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { CreateDeviceGiftCardDto } from "./create-device-gift-card.dto";
import { DeviceGiftCardDoc } from "../entities/device-gift-card.entity";

export class UpdateDeviceGiftCardDto extends PartialType(
  IntersectionType(
    PickType(DeviceGiftCardDoc, ["expireAt"]),
    CreateDeviceGiftCardDto,
  ),
) {}
