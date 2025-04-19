import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PalAppPaymentDoc } from "../entities/payment.entity";

const sortParams = getSortParams(PalAppPaymentDoc);

export class PalAppListPaymentQuery extends OmitType(QueryDto, ["_sort"]) {
  /**
   * 订阅Id
   */
  @IsOptional()
  @IsMongoId()
  subscriptionId?: string;

  /**
   * 订单Id
   */
  @IsOptional()
  @IsMongoId()
  orderId?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
