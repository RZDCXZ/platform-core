import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { TagDoc } from "../entities/tag.entity";

import { UpdateTagDto } from "./update-tag.dto";

const sortParams = getSortParams(TagDoc);

export class ListTagQuery extends IntersectionType(
  PickType(UpdateTagDto, ["color"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 标签名称 精确查询
   */
  @IsOptional()
  @IsString({ each: true })
  name?: string[];

  /**
   * 标签名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
