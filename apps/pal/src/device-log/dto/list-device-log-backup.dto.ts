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
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { DeviceLogBackupDoc } from "../entities/device-log-backup.entity";
import { DeviceLogType } from "../entities/device-log.entity";

const sortParams = getSortParams(DeviceLogBackupDoc);

export class ListDeviceLogBackupQuery extends IntersectionType(
  PartialType(
    PickType(DeviceLogBackupDoc, [
      "userId",
      "source",
      "userIds",
      "virtualDeviceIds",
      "gearIds",
      "characterIds",
      "chatTopicIds",
      "achievementIds",
      "achievementTypeIds",
      "achievementProgressIds",
      "deviceSeries",
      "status",
      "userFigurineTokenIds",
      "retryCount",
    ] as const),
  ),
  OmitType(QueryDto, ["_sort"]),
  PickType(DeviceLogBackupDoc, ["userScope"] as const),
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
   * 最大计数限制
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  "_maxCountLimit"?: number;

  /**
   * 重试次数小于
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  "retryCount_lt"?: number;
}
