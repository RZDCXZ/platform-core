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

export enum UserCheckInType {
  DAILY_APP_CHECK_IN = "DAILY_APP_CHECK_IN",
}

@Schema()
@SortFields(["checkInAt"])
export class UserCheckInRecordDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  userId: string;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(UserCheckInType)
  @ApiProperty({
    enum: UserCheckInType,
    enumName: "UserCheckInRecordType",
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

export const UserCheckInRecordSchema = helper(
  SchemaFactory.createForClass(UserCheckInRecordDoc),
);
export class UserCheckInRecord extends IntersectionType(
  UserCheckInRecordDoc,
  MongoEntity,
) {}
export type UserCheckInRecordDocument = UserCheckInRecordDoc & Document;

UserCheckInRecordSchema.index(
  {
    userId: 1,
    type: 1,
    checkInAt: 1,
  },
  { unique: true },
);
