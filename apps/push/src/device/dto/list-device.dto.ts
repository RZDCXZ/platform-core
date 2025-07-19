import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateDeviceDto } from "./update-device.dto";

const sortParams = getSortParams({});

export class ListDeviceQuery extends IntersectionType(
  PickType(UpdateDeviceDto, ["userId"]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 项目ID
   */
  @IsOptional()
  @IsMongoId()
  projectId?: string;

  /**
   * 服务商ID
   */
  @IsOptional()
  @IsMongoId()
  providerId?: string;

  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
