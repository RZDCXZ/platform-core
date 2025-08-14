import { ApiProperty, OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

import { toSortParams } from "src/lib/sort";

import { QueryDto } from "./query.dto";

const sortParams = toSortParams(["displayOrder"]);

export class DigitalContentsQuery extends OmitType(QueryDto, [
  "_sort",
  "id",
] as const) {
  /**
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    required: false,
  })
  title_like?: string;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    required: false,
  })
  displayOrder_gt?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
