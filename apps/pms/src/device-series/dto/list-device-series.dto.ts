import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsMongoId, IsNumber, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { DeviceSeriesDoc } from "../entities/device-series.entity";

import { UpdateDeviceSeriesDto } from "./update-device-series.dto";

const sortParams = getSortParams(DeviceSeriesDoc);

export class ListDeviceSeriesQuery extends IntersectionType(
  PickType(UpdateDeviceSeriesDto, ["seriesName", "bu"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 系列模型名称 模糊查询
   */
  @IsOptional()
  @IsString()
  seriesName_like?: string;

  /**
   * 系列模型编号
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  seriesNo?: number[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
