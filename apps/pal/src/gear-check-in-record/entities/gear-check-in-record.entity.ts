import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export enum GearCheckInType {
  DAILY_FIRST_CHAT = "DAILY_FIRST_CHAT",
  DAILY_CHAT_30MIN = "DAILY_CHAT_30MIN",
}

@Schema()
@SortFields(["checkInAt"])
export class GearCheckInRecordDoc {
  /**
   * 设备id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  gearId: string;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(GearCheckInType)
  @ApiProperty({
    enum: GearCheckInType,
    enumName: "GearCheckInType",
  })
  @Prop()
  type: string;

  /**
   * 打卡时间
   */
  @IsNotEmpty()
  @Prop()
  checkInAt: Date;

  /**
   * 虚拟设备 id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  virtualDeviceId: string;

  /**
   * 用户id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  userId: string;

  /**
   * 用户来源
   */
  @IsOptional()
  @IsString()
  @Prop()
  userScope?: string;

  /**
   * 客户端
   */
  @IsOptional()
  @IsString()
  @Prop()
  userAgent?: string;

  /**
   * 打卡IP
   */
  @IsOptional()
  @IsString()
  @Prop()
  checkInIp?: string;
}

export const GearCheckInRecordSchema = helper(
  SchemaFactory.createForClass(GearCheckInRecordDoc),
);
export class GearCheckInRecord extends IntersectionType(
  GearCheckInRecordDoc,
  MongoEntity,
) {}
export type GearCheckInRecordDocument = GearCheckInRecordDoc & Document;

GearCheckInRecordSchema.index(
  {
    gearId: 1,
    type: 1,
    checkInAt: 1,
  },
  { unique: true },
);
