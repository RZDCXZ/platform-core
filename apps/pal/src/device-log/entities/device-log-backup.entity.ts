import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsDefined,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { DeviceLogSource, DeviceLogType } from "./device-log.entity";

export enum DeviceLogBackupStatus {
  /**
   * 未存入
   */
  OPEN = "OPEN",

  /**
   * 已存入
   */
  CLOSE = "CLOSE",
}

@Schema({ _id: false })
class DateTimeRangeDoc {
  /**
   * 起始时间
   */
  @IsNotEmpty()
  @IsDate()
  @Prop()
  start: Date;
  /**
   * 终止时间
   */
  @IsNotEmpty()
  @IsDate()
  @Prop()
  end: Date;
}
const DateTimeRangeSchema = SchemaFactory.createForClass(DateTimeRangeDoc);
class DateTimeRange extends DateTimeRangeDoc {}

@Schema()
export class DeviceLogBackupDoc {
  /**
   * 来源
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogSource)
  @ApiProperty({
    enum: DeviceLogSource,
    enumName: "DeviceLogSource",
  })
  @Prop({ index: true })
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
  @Prop({ index: true })
  type: DeviceLogType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ index: true })
  userId: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 用户ID数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  userIds?: string[];

  /**
   * 虚拟设备 ID 数组数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop({ index: true })
  virtualDeviceIds?: string[];

  /**
   * aiot 的设备 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  gearIds?: string[];

  /**
   * 角色 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  characterIds?: string[];

  /**
   * 聊天主题 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  chatTopicIds?: string[];

  /**
   * 成就 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  achievementIds?: string[];

  /**
   * 成就类别 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  achievementTypeIds?: string[];

  /**
   * 成就进度 ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  achievementProgressIds?: string[];

  /**
   * series数组
   */
  @IsOptional()
  @IsNumber({}, { each: true })
  @Type(() => Number)
  @Prop()
  deviceSeries?: number[];

  /**
   * 存储文件的key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  key: string;

  /**
   * 状态
   */
  @IsNotEmpty()
  @IsEnum(DeviceLogBackupStatus)
  @ApiProperty({
    enum: DeviceLogBackupStatus,
    enumName: "DeviceLogBackupStatus",
  })
  @Prop({ index: true })
  status: DeviceLogBackupStatus;

  /**
   * 日志时间范围
   */
  @IsNotEmpty()
  @IsDefined()
  @ValidateNested()
  @Type(() => DateTimeRange)
  @Prop({ type: DateTimeRangeSchema })
  timeRange: DateTimeRange;

  /**
   * 日志条数
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  size: number;

  /**
   * 备注: 主要用来记录保存磁盘时的错误信息
   */
  @IsOptional()
  @IsString()
  @Prop()
  remark?: string;

  /**
   * 重试次数
   */
  @IsOptional()
  @IsNumber()
  @Prop({ default: 0 })
  retryCount?: number;

  /**
   * deviceLog id数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  logIds?: string[];

  /**
   * uft ID 数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @Prop()
  userFigurineTokenIds?: string[];
}

export const DeviceLogBackupSchema = helper(
  SchemaFactory.createForClass(DeviceLogBackupDoc),
);
export class DeviceLogBackup extends IntersectionType(
  DeviceLogBackupDoc,
  MongoEntity,
) {}
export type DeviceLogBackupDocument = DeviceLogBackup & Document;

DeviceLogBackupSchema.index({
  source: 1,
  type: 1,
  userId: 1,
  createAt: -1,
  updateAt: -1,
});
DeviceLogBackupSchema.index({
  createAt: -1,
  updateAt: -1,
});
DeviceLogBackupSchema.index({
  userId: 1,
  virtualDeviceIds: 1,
  createAt: -1,
  updateAt: -1,
});

DeviceLogBackupSchema.index({
  userId: 1,
  "timeRange.start": 1,
  "timeRange.end": 1,
});
DeviceLogBackupSchema.index({
  virtualDeviceIds: 1,
  "timeRange.start": 1,
  "timeRange.end": 1,
});
DeviceLogBackupSchema.index({
  gearIds: 1,
  "timeRange.start": 1,
  "timeRange.end": 1,
});
DeviceLogBackupSchema.index({
  virtualDeviceIds: 1,
  type: 1,
  "timeRange.start": 1,
  "timeRange.end": 1,
});
DeviceLogBackupSchema.index({
  gearIds: 1,
  type: 1,
  "timeRange.start": 1,
  "timeRange.end": 1,
});
DeviceLogBackupSchema.index({
  userIds: 1,
  type: 1,
  "timeRange.start": 1,
  "timeRange.end": 1,
});
DeviceLogBackupSchema.index(
  { logIds: 1 },
  {
    unique: true,
    partialFilterExpression: { logIds: { $exists: true } },
  },
);
