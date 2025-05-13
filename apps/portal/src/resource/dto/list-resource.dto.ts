import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateResourceDto } from "./update-resource.dto";

const sortParams = getSortParams({});

export class ListResourceQuery extends IntersectionType(
  PickType(UpdateResourceDto, ["name", "contentType", "labelIds"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 按key筛选
   */
  @IsOptional()
  @IsString({ each: true })
  key?: string[];

  /**
   * 内容类型 前缀匹配
   */
  @IsOptional()
  @IsString({ each: true })
  "contentType_start"?: string[];

  /**
   * 内容类型 前缀不匹配
   */
  @IsOptional()
  @IsString({ each: true })
  "contentType_not_start"?: string[];

  /**
   * 合作伙伴id
   */
  @IsOptional()
  @IsMongoId()
  "partnerId"?: string;

  /**
   * 名称模糊搜索
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
