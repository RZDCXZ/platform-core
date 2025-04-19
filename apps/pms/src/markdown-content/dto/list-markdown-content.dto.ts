import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { LeadsDoc } from "src/leads";
import { getSortParams } from "src/lib/sort";

import { UpdateMarkdownContentDto } from "./update-markdown-content.dto";

const sortParams = getSortParams(LeadsDoc);
export class ListMarkdownContentQuery extends IntersectionType(
  PickType(UpdateMarkdownContentDto, ["name"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 文档名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 订阅时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gte?: Date;

  /**
   * 订阅时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 订阅时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 订阅时间小于等于该时间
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
