import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "./query.dto";

export class DigitalContentsQuery extends QueryDto {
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
}
