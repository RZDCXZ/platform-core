import { PartialType, PickType } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { GiftCardDoc } from "../entities/gift-card.entity";

export class UpdateGicByRedeemDto extends PartialType(
  PickType(GiftCardDoc, ["uid", "useAt"]),
) {
  /**
   * 订单 ID
   */
  @IsOptional()
  @IsString({ each: true })
  orderIds?: string[];

  /**
   * 订阅 ID
   */
  @IsOptional()
  @IsString()
  subscriptionId?: string;
}
