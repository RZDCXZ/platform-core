import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { DeviceLogSource, DeviceLogType } from "../entities/device-log.entity";

export class CreateDeviceLogBackupDto {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogSource)
  @ApiProperty({
    enum: DeviceLogSource,
    enumName: "DeviceLogSource",
  })
  source: DeviceLogSource;

  /**
   * 类别
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogType)
  @ApiProperty({
    enum: DeviceLogType,
    enumName: "DeviceLogType",
  })
  type: DeviceLogType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  userId: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  userScope?: string;

  /**
   * 用户 ID
   */
  @IsOptional()
  @IsMongoId()
  userIds?: string;

  /**
   * 虚拟设备 ID
   */
  @IsOptional()
  @IsMongoId()
  virtualDeviceIds: string;

  /**
   * aiot 的设备 ID
   */
  @IsOptional()
  @IsMongoId()
  gearIds?: string;

  /**
   * 角色 ID
   */
  @IsOptional()
  @IsMongoId()
  characterIds?: string;

  /**
   * 聊天主题 ID
   */
  @IsOptional()
  @IsMongoId()
  chatTopicIds?: string;

  /**
   * 报告 ID
   */
  @IsOptional()
  @IsMongoId()
  reportIds?: string;

  /**
   * 成就 ID
   */
  @IsOptional()
  @IsMongoId()
  achievementIds?: string;

  /**
   * 成就类别 ID 数组
   */
  @IsOptional()
  @IsMongoId()
  achievementTypeIds?: string;

  /**
   * 成就进度 ID 数组
   */
  @IsOptional()
  @IsMongoId()
  achievementProgressIds?: string;

  /**
   * series数组
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  deviceSeries?: number;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  start: Date;

  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  end: Date;

  /**
   * UTF ID 数组
   */
  @IsOptional()
  @IsMongoId()
  userFigurineTokenIds?: string;
}
