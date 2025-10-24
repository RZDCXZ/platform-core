import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsMongoId, IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateCharacterDto } from "./update-character.dto";
import { CharacterDoc } from "../entities/character.entity";

const sortParams = getSortParams(CharacterDoc);

export class ListCharacterQuery extends IntersectionType(
  PickType(UpdateCharacterDto, [
    "type",
    "tagIds",
    "tunedLLMId",
    "tunedLLMBackupId",
    "voiceId",
    "series",
    "name",
    "gender",
    "keywords",
    "labelIds",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 关键词 模糊查询
   */
  @IsOptional()
  @IsString()
  "keywords_like"?: string;

  /**
   * 搜索 (在name和tunedLLM.name中OR搜索)
   */
  @IsOptional()
  @IsString()
  "search"?: string;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  "displayOrder_gt"?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  "displayOrder_lt"?: number;

  /**
   * 设计师姓名
   */
  @IsOptional()
  @IsString()
  "designer.name"?: string;

  /**
   * 动画师姓名
   */
  @IsOptional()
  @IsString()
  "animator.name"?: string;

  /**
   * 不包含系列
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  "series_nin"?: number[];

  /**
   * 不包含标签
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "tagIds_nin"?: string[];

  /**
   * 不等于预训练大模型
   */
  @IsOptional()
  @IsMongoId()
  "tunedLLMId_ne"?: string;

  /**
   * 不等于声音资源
   */
  @IsOptional()
  @IsMongoId()
  "voiceIdId_ne"?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
