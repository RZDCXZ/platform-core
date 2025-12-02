import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateResourcePolicyDto } from "./update-resource-policy.dto";
import { ResourcePolicyDoc } from "../entities/resource-policy.entity";

const sortParams = getSortParams(ResourcePolicyDoc);

export class ListResourcePolicyQuery extends IntersectionType(
  PickType(UpdateResourcePolicyDto, ["resource", "resourceType"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * title 精确查询
   */
  @IsOptional()
  @IsString()
  title?: string;

  /**
   * title 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * filters数组的过滤条件，mongodb查询语句的json字符串
   */
  @IsOptional()
  @IsString()
  filters?: string;

  /**
   * scopes查询，每个元素格式为scopeLevel:scope
   */
  @IsOptional()
  @IsString({ each: true })
  scopes?: string[];

  /**
   * resources 查询，每个元素格式为resourceType:resource
   */
  @IsOptional()
  @IsString({ each: true })
  resources?: string[];
  /**
   * 排序值大于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  "displayOrder_gt"?: number;

  /**
   * 排序值大于等于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  "displayOrder_gte"?: number;

  /**
   * 排序值小于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  "displayOrder_lt"?: number;

  /**
   * 排序值小于等于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  "displayOrder_lte"?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * 是否对resource进行populate
   */
  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  populate?: boolean;

  /**
   * MongoDB原生查询对象的JSON字符串，支持复杂查询如$and、$or、$in等
   * @example '{"$and":[{"filters":{"$in":["mfrId:xxx","mfrId:yyy"]}},{"filters":{"$in":["seriesId:zzz"]}}]}'
   */
  @IsOptional()
  @IsString()
  mongoQuery?: string;
}
