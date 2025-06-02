import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { CreateDiscountOrderTicketDto } from "./create-discount-order-ticket.dto";
import {
  DiscountOrderTicketDoc,
  DOTStatus,
} from "../entities/discount-order-ticket.entity";

const sortParams = getSortParams(DiscountOrderTicketDoc);

export class ListDiscountOrderTicketQuery extends IntersectionType(
  PickType(PartialType(CreateDiscountOrderTicketDto), [
    "customerId",
    "planId",
    "deviceSn",
  ] as const),
  OmitType(QueryDto, ["id", "_sort"]),
  PickType(DiscountOrderTicketDoc, ["customerScope"] as const),
) {
  @IsOptional()
  @IsMongoId()
  id?: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsEnum(DOTStatus)
  @ApiProperty({ enum: DOTStatus })
  status?: DOTStatus;

  /**
   * 创建时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gte?: Date;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 创建时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
