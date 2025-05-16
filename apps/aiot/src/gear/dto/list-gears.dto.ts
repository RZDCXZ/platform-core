import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { GearDoc } from "../entities/gear.entity";

import { UpdateGearDto } from "./update-gear.dto";

const sortParams = getSortParams(GearDoc);
export class ListGearsQuery extends IntersectionType(
  PickType(UpdateGearDto, ["bindTo", "userScope"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * id
   */
  @IsOptional()
  @IsString({ each: true })
  id?: string[];

  /**
   * 设备 eid
   */
  @IsOptional()
  @IsString({ each: true })
  eid?: string[];

  /**
   * 设备 sn
   */
  @IsOptional()
  @IsString({ each: true })
  sn?: string[];

  /**
   * 激活时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  firstSeenAt_gte?: Date;

  /**
   * 激活时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  firstSeenAt_gt?: Date;

  /**
   * 激活时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  firstSeenAt_lt?: Date;

  /**
   * 激活时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  firstSeenAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
