import {
  ApiProperty,
  ApiPropertyOptional,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Transform } from "class-transformer";
import { IsArray, IsEnum, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import {
  DigitalContentDraftDoc,
  DigitalContentDraftType,
} from "../entities/digital-content-draft.entity";

const sortParams = getSortParams({});

// 新增
export enum ListDigitalContentDraftStatus {
  PENDING = "PENDING",
  ASSIGNED = "ASSIGNED",
  REJECTED = "REJECTED",
  APPROVED = "APPROVED",
  STORED = "STORED",
  EMTPY = "EMTPY", // 新增无状态
}
export class ListDigitalContentDraftQuery extends IntersectionType(
  PickType(DigitalContentDraftDoc, ["assignTo", "title", "audioTrackId"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 类型
   */
  @IsOptional()
  @IsArray()
  @IsEnum(DigitalContentDraftType, { each: true })
  @ApiPropertyOptional({
    description:
      "类型筛选，支持多个值。格式: type[]=AUDIO_TRACK&type[]=OTHER 或 type=AUDIO_TRACK",
    enum: DigitalContentDraftType,
    isArray: true,
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  type?: DigitalContentDraftType[];
  /**
   * 状态
   */
  @IsOptional()
  @IsArray()
  @IsEnum(ListDigitalContentDraftStatus, { each: true })
  @ApiPropertyOptional({
    description:
      "状态筛选，支持多个值。格式: status[]=PENDING&status[]=ASSIGNED 或 status=ASSIGNED",
    enum: ListDigitalContentDraftStatus,
    isArray: true,
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  status?: ListDigitalContentDraftStatus[];

  /**
   * 作者
   */
  @IsOptional()
  @IsString()
  author?: string;

  /**
   * 标题
   */
  @IsOptional()
  @IsString()
  @ApiPropertyOptional({
    description: "标题模糊搜索",
  })
  title_like?: string;

  /**
   * 标签筛选
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ApiPropertyOptional({
    description: "标签筛选",
    isArray: true,
  })
  @Transform(({ value }) => (Array.isArray(value) ? value : [value]))
  tags?: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
