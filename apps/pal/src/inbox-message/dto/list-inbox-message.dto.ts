import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { InboxMessageDoc } from "../entities/inbox-message.entity";

const sortParams = getSortParams(InboxMessageDoc);
export class ListInboxMessageQuery extends IntersectionType(
  PartialType(
    PickType(InboxMessageDoc, ["type", "uid", "status", "userScope"] as const),
  ),
  OmitType(QueryDto, ["id", "_sort"]),
) {
  /**
   * 通知id
   */
  @IsOptional()
  @IsString()
  id?: string;

  /**
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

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
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
