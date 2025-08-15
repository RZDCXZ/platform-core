import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "../../common/query.dto";
import { getSortParams } from "../../common/sort";
import { AchievementBaseDoc } from "../entities/achievement.entity";

const sortParams = getSortParams(AchievementBaseDoc);
export class ListAchievementQuery extends IntersectionType(
  PartialType(PickType(AchievementBaseDoc, ["name"] as const)),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 分类
   */
  @IsOptional()
  @IsMongoId()
  @ApiProperty({ type: String, required: false, description: "分类" })
  achievementTypeId?: string;

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ type: String, required: false, description: "名称 模糊查询" })
  name_like?: string;

  /**
   * 开始时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "开始时间大于等于" })
  startAt_gte?: Date;

  /**
   * 开始时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "开始时间大于" })
  startAt_gt?: Date;

  /**
   * 开始时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "开始时间小于" })
  startAt_lt?: Date;

  /**
   * 开始时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "开始时间小于等于" })
  startAt_lte?: Date;

  /**
   * 结束时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "结束时间大于等于" })
  endAt_gte?: Date;

  /**
   * 结束时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "结束时间大于" })
  endAt_gt?: Date;

  /**
   * 结束时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "结束时间小于" })
  endAt_lt?: Date;

  /**
   * 结束时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({ type: Date, required: false, description: "结束时间小于等于" })
  endAt_lte?: Date;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @ApiProperty({ type: Number, required: false, description: "排序值" })
  displayOrder_gt?: number;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams, required: false, description: "排序参数" })
  _sort?: (typeof sortParams)[number];
}
