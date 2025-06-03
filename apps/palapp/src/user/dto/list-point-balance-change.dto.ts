import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PalAppPointBalanceChangeDoc } from "../entities/point-balance-change.entity";

const sortParams = getSortParams(PalAppPointBalanceChangeDoc);

export class PalAppListPointBalanceChangeQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort", "_offset"]),
) {
  /**
   * 发生时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 发生时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
