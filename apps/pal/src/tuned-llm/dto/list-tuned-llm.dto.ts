import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateTunedLLMDto } from "./update-tuned-llm.dto";
import { TunedLLMDoc } from "../entities/tuned-llm.entity";

const sortParams = getSortParams(TunedLLMDoc);
export class ListTunedLLMQuery extends IntersectionType(
  PickType(UpdateTunedLLMDto, ["llm"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * Key 精确查询
   */
  @IsOptional()
  @IsString()
  key?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
