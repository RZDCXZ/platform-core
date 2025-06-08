import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateTriggerDto } from "./update-trigger.dto";
import { TriggerDoc, TriggerType } from "../entities/trigger.entity";

const sortParams = getSortParams(TriggerDoc);

export class ListTriggerQuery extends IntersectionType(
  PickType(UpdateTriggerDto, ["target", "key"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 类型
   */
  @IsOptional()
  @IsEnum(TriggerType, { each: true })
  @ApiProperty({
    enum: TriggerType,
    enumName: "TriggerType",
    isArray: true,
  })
  type?: TriggerType[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 触发器描述 模糊筛选
   */
  @IsOptional()
  @IsString()
  description_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
