import {
  ApiHideProperty,
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { DateTimeRange } from "@repo/shared-module/common/entities/datetime-range.entity";
import { Type } from "class-transformer";
import {
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdatePodcastDto } from "./update-podcast.dto";
import { PodcastDoc } from "../entities/podcast.entity";

const sortParams = getSortParams(PodcastDoc);
export class ListPodcastQuery extends IntersectionType(
  PickType(UpdatePodcastDto, [
    "title",
    "description",
    "tunedLLM",
    "tunedLLMBackup",
    "labelIds",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * 描述 模糊查询
   */
  @IsOptional()
  @IsString()
  description_like?: string;

  /**
   * 搜索 (在title和tunedLLM.name中OR搜索)
   */
  @IsOptional()
  @IsString()
  search?: string;

  /**
   * 虚拟设备数量大于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  virtualDeviceCount_gt?: number;

  /**
   * 虚拟设备数量小于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  virtualDeviceCount_lt?: number;

  /**
   * 虚拟设备数量大于等于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  virtualDeviceCount_gte?: number;

  /**
   * 虚拟设备数量小于等于
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  virtualDeviceCount_lte?: number;

  /**
   * 开放时间
   */
  @ApiHideProperty()
  @IsOptional()
  @ValidateNested()
  @Type(() => DateTimeRange)
  openTime?: DateTimeRange;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
