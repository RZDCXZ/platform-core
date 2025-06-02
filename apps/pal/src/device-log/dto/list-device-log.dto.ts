import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsDate,
  IsEnum,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateDeviceLogDto } from "./update-device-log.dto";
import { DeviceLogDoc, DeviceLogType } from "../entities/device-log.entity";

const sortParams = getSortParams(DeviceLogDoc);

export class ListDeviceLogQuery extends IntersectionType(
  PickType(UpdateDeviceLogDto, [
    "userId",
    "source",
    "userIds",
    "virtualDeviceIds",
    "gearIds",
    "characterIds",
    "chatTopicIds",
    "reportIds",
    "achievementIds",
    "achievementTypeIds",
    "achievementProgressIds",
    "deviceSeries",
    "userFigurineTokenIds",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
  PickType(DeviceLogDoc, ["userScope"] as const),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  "id"?: string[];

  /**
   * 发生时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gte"?: Date;

  /**
   * 发生时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gt"?: Date;

  /**
   * 发生时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lt"?: Date;

  /**
   * 发生时间小于等于该时间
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
   * 类别
   */
  @IsOptional()
  @IsEnum(DeviceLogType, { each: true })
  "type"?: string[];

  /**
   * 内容适度 存在查询
   */
  @IsOptional()
  @IsBooleanString()
  "moderation_exists"?: boolean;

  /**
   * 内容适度 标志查询
   */
  @IsOptional()
  @IsBooleanString()
  "moderation.flagged"?: boolean;
}
