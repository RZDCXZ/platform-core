import { IntersectionType, PartialType, PickType } from "@nestjs/swagger";

import { GiftCardDoc } from "src/gift-card/entities/gift-card.entity";

import { CreateGiftCardDto } from "./create-gift-card.dto";

export class UpdateGiftCardDto extends PartialType(
  IntersectionType(PickType(GiftCardDoc, ["expireAt"]), CreateGiftCardDto),
) {}
