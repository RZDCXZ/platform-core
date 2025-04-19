import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { ResellerDoc } from "../entities/reseller.entity";

const sortParams = getSortParams(ResellerDoc);

export class ListResellerQuery extends IntersectionType(
  PartialType(PickType(ResellerDoc, ["name", "lastOutboundAt", "bu"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * ID精确查询
   */
  @IsOptional()
  @IsMongoId()
  id?: string;

  /**
   * 名称模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 最近出库时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastOutboundAt_gte?: Date;

  /**
   * 最近出库时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastOutboundAt_gt?: Date;

  /**
   * 最近出库时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastOutboundAt_lt?: Date;

  /**
   * 最近出库时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  lastOutboundAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
