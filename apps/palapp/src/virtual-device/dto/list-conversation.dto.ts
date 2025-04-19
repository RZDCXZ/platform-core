import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PalAppConversationDoc } from "../entities/conversation.entity";

const sortParams = getSortParams(PalAppConversationDoc);

export class PalAppListConversationQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 发生时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gte?: Date;

  /**
   * 发生时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 发生时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 发生时间小于等于该时间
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
