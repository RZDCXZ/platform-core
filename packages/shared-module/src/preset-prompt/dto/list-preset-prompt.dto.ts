import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { UpdatePresetPromptDto } from "./update-preset-prompt.dto";
import { QueryDto } from "../../common/query.dto";
import { getSortParams } from "../../common/sort/sortable";
import { PresetPromptBaseDoc } from "../entities/preset-prompt.entity";

const sortParams = getSortParams(PresetPromptBaseDoc);

export class ListPresetPromptQuery extends IntersectionType(
  PickType(UpdatePresetPromptDto, ["title"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  @ApiProperty({
    type: String,
    required: false,
    description: "提示词标题模糊匹配",
  })
  @IsOptional()
  @IsString()
  title_like?: string;

  @ApiProperty({
    type: String,
    required: false,
    description: "提示词内容模糊匹配",
  })
  @IsOptional()
  @IsString()
  prompt_like?: string;

  /**
   * 创建时间大于等于
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "创建时间大于等于",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_gte?: Date;

  /**
   * 创建时间大于
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "创建时间大于",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_gt?: Date;

  /**
   * 创建时间小于
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "创建时间小于",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_lt?: Date;

  /**
   * 创建时间小于等于
   */
  @ApiProperty({
    type: Date,
    required: false,
    description: "创建时间小于等于",
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createdAt_lte?: Date;

  /**
   * 排序值
   */
  @ApiProperty({
    type: Number,
    description: "排序值",
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder_gt?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    enum: sortParams,
    required: false,
    description: "排序参数",
  })
  _sort?: (typeof sortParams)[number];
}
