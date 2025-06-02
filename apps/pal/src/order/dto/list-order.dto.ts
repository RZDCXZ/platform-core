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

import { UpdateOrderDto } from "./update-order.dto";
import { OrderDoc } from "../entities/order.entity";

const sortParams = getSortParams(OrderDoc);

export class ListOrderQuery extends IntersectionType(
  PickType(UpdateOrderDto, [
    "uid",
    "planId",
    "status",
    "channel",
    "externalId",
  ] as const),
  OmitType(QueryDto, ["id", "_sort"]),
  PickType(OrderDoc, ["userScope"] as const),
) {
  /**
   * 订单编号
   */
  @IsOptional()
  @IsString()
  id?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * 创建时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gte?: Date;

  /**
   * 创建时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 创建时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 创建时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lte?: Date;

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
}
