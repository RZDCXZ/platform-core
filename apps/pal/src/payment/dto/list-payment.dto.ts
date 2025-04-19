import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PaymentDoc } from "../entities/payment.entity";

import { UpdatePaymentDto } from "./update-payment.dto";

const sortParams = getSortParams(PaymentDoc);

export class ListPaymentQuery extends IntersectionType(
  PickType(UpdatePaymentDto, [
    "subscriptionId",
    "uid",
    "orderId",
    "channel",
    "txn",
    "externalId",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
  PickType(PaymentDoc, ["userScope"] as const),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * 订单时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  orderCreateAt_gte?: Date;

  /**
   * 订单时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  orderCreateAt_gt?: Date;

  /**
   * 订单时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  orderCreateAt_lt?: Date;

  /**
   * 订单时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  orderCreateAt_lte?: Date;

  /**
   * 订阅时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  subscriptionCreateAt_gte?: Date;

  /**
   * 订阅时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  subscriptionCreateAt_gt?: Date;

  /**
   * 订阅时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  subscriptionCreateAt_lt?: Date;

  /**
   * 订阅时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  subscriptionCreateAt_lte?: Date;

  /**
   * 支付时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  purchaseAt_gte?: Date;

  /**
   * 支付时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  purchaseAt_gt?: Date;

  /**
   * 支付时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  purchaseAt_lt?: Date;

  /**
   * 支付时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  purchaseAt_lte?: Date;

  /**
   * 套餐ID
   */
  @IsOptional()
  @IsString()
  planId?: string;
}
