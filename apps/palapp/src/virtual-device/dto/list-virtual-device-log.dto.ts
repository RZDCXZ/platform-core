import { ApiProperty, IntersectionType, OmitType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import {
  PalAppVirtualDeviceLogDoc,
  PalAppVirtualDeviceLogType,
} from "../entities/virtual-device-log.entity";

const sortParams = getSortParams(PalAppVirtualDeviceLogDoc);

export class PalAppListVirtualDeviceLogQuery extends IntersectionType(
  OmitType(QueryDto, ["_sort", "_offset"]),
) {
  /**
   * 类别
   */
  @IsOptional()
  @IsEnum(PalAppVirtualDeviceLogType, { each: true })
  type?: string[];

  /**
   * 聊天主题 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  chatTopicIds?: string[];

  /**
   * 发生时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 发生时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
