import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { GicGenRecordDoc } from "src/gic-gen-record/entities/gic-gen-record.entity";
import { getSortParams } from "src/lib/sort";

import { UpdateGicGenRecordDto } from "./update-gic-gen-record.dto";

const sortParams = getSortParams(GicGenRecordDoc);
export class ListGicGenRecordQuery extends IntersectionType(
  PickType(UpdateGicGenRecordDto, ["generalCampaign", "tags", "week"] as const),
  PickType(GicGenRecordDoc, ["status"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 创建时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gte"?: Date;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gt"?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lt"?: Date;

  /**
   * 创建时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lte"?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];

  /**
   * 按 deviceMfrId 筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  deviceMfrId?: string[];

  /**
   * 按 deviceSellerId 筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  deviceSellerId?: string[];
}
