import { ApiProperty, ApiPropertyOptional, OmitType } from "@nestjs/swagger";
import { Expose, Transform } from "class-transformer";
import {
  IsOptional,
  IsMongoId,
  IsString,
  IsEnum,
  IsArray,
  IsInt,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { PodDoc, PodType } from "../entities/pod.entity";

const sortParams = getSortParams(PodDoc);

export class ListPodQuery extends OmitType(QueryDto, ["_sort"]) {
  /**
   * 按digitalId筛选
   */
  @IsOptional()
  @IsString()
  "digitalId"?: string;

  /**
   * 按名称筛选
   */
  @IsOptional()
  @IsString()
  "title"?: string;

  /**
   * 按类型筛选
   */
  @IsOptional()
  @IsArray()
  @IsEnum(PodType, { each: true })
  @ApiPropertyOptional({
    description:
      "类型筛选，支持多个值。格式: type[]=INTERCOM&type[]=CHAT 或 type=CHAT",
    enum: PodType,
    isArray: true,
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  "type"?: PodType[];

  /**
   * 按拥有者 ID筛选
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "ownerId" })
  @ApiProperty({ name: "ownerId" })
  "owner"?: string;

  /**
   * 成员数量小于
   */
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  "memberCount_lt"?: number;

  /**
   * 成员数量小于等于
   */
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  "memberCount_lte"?: number;

  /**
   * 成员数量大于
   */
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  "memberCount_gt"?: number;

  /**
   * 成员数量大于等于
   */
  @IsOptional()
  @IsInt()
  @Transform(({ value }) => parseInt(value))
  "memberCount_gte"?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
