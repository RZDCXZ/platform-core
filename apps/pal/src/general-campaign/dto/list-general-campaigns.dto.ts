import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { GeneralCampaignDoc } from "src/general-campaign/entities/general-campaign.entity";
import { getSortParams } from "src/lib/sort";

import { UpdateGeneralCampaignDto } from "./update-general-campaign.dto";

const sortParams = getSortParams(GeneralCampaignDoc);

export class ListGeneralCampaignQuery extends IntersectionType(
  PickType(UpdateGeneralCampaignDto, ["gtmLabels", "name"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 创建时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gte"?: Date;

  /**
   * 创建时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gt"?: Date;

  /**
   * 创建时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lt"?: Date;

  /**
   * 创建时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lte"?: Date;

  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];

  /**
   * plan id
   */
  @IsOptional()
  @IsString()
  "freePlan.id"?: string;
}
