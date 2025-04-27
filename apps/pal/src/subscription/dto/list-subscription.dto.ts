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

import { SubscriptionDoc } from "../entities/subscription.entity";

import { UpdateSubscriptionDto } from "./update-subscription.dto";

const sortParams = getSortParams(SubscriptionDoc);

export class ListSubscriptionQuery extends IntersectionType(
  PickType(UpdateSubscriptionDto, [
    "uid",
    "channel",
    "status",
    "planId",
    "externalId",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
  PickType(SubscriptionDoc, ["userScope"] as const),
) {
  /**
   * 订单编号
   */
  @IsOptional()
  @IsString({ each: true })
  "id"?: string[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];

  /**
   * 支付时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "nextRenewAt_gte"?: Date;

  /**
   * 支付时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "nextRenewAt_gt"?: Date;

  /**
   * 支付时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "nextRenewAt_lt"?: Date;

  /**
   * 支付时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "nextRenewAt_lte"?: Date;

  /**
   * 订阅创建时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gte"?: Date;

  /**
   * 订阅创建时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gt"?: Date;

  /**
   * 订阅创建时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lt"?: Date;

  /**
   * 订阅创建时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lte"?: Date;
}
