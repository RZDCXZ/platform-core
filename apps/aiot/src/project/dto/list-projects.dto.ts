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

import { ProjectDoc } from "../entities/project.entity";

import { CreateProjectDto } from "./create-project.dto";

const sortParams = getSortParams(ProjectDoc);
export class ListProjectsQuery extends IntersectionType(
  PartialType(PickType(CreateProjectDto, ["name", "key"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * id
   */
  @IsOptional()
  @IsString({ each: true })
  id?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * key 模糊查询
   */
  @IsOptional()
  @IsString()
  key_like?: string;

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
   * 更新时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  updateAt_gte?: Date;

  /**
   * 更新时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  updateAt_gt?: Date;

  /**
   * 更新时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  updateAt_lt?: Date;

  /**
   * 更新时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  updateAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
