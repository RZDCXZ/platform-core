import {
  UserCheckInRecord,
  UserCheckInRecordType,
} from "@haivivi/pal-sdk-ts-fetch";
import { Schema } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export const UserCheckInTypeEnum: { [K in UserCheckInRecordType]: K } = {
  DAILY_APP_CHECK_IN: "DAILY_APP_CHECK_IN",
};

@Schema()
@SortFields(["day"])
export class PalAppUserCheckInRecordDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  userId: string;

  /**
   * 类型
   */
  @IsNotEmpty()
  @ApiProperty({
    enum: UserCheckInTypeEnum,
    enumName: "UserCheckInRecordType",
  })
  type: UserCheckInRecordType;

  /**
   * 打卡时间
   */
  @IsNotEmpty()
  checkInAt: Date;

  /**
   * 用户来源
   */
  @IsOptional()
  @IsString()
  userScope?: string;

  /**
   * 客户端
   */
  @IsOptional()
  @IsString()
  userAgent?: string;

  /**
   * 打卡IP
   */
  @IsOptional()
  @IsString()
  checkInIp?: string;
}

export class PalAppUserCheckInRecord extends IntersectionType(
  PalAppUserCheckInRecordDoc,
  MongoEntity,
) {
  static transToInstance(userCheckInRecord: UserCheckInRecord) {
    if (!userCheckInRecord) return null;
    const palAppUserCheckInRecord = new PalAppUserCheckInRecord();
    palAppUserCheckInRecord.id = userCheckInRecord.id;
    palAppUserCheckInRecord.userId = userCheckInRecord.userId;
    palAppUserCheckInRecord.type = userCheckInRecord.type;
    palAppUserCheckInRecord.checkInAt = userCheckInRecord.checkInAt;
    palAppUserCheckInRecord.userScope = userCheckInRecord.userScope;
    palAppUserCheckInRecord.userAgent = userCheckInRecord.userAgent;
    palAppUserCheckInRecord.checkInIp = userCheckInRecord.checkInIp;
    palAppUserCheckInRecord.createAt = userCheckInRecord.createAt;
    palAppUserCheckInRecord.updateAt = userCheckInRecord.updateAt;
    palAppUserCheckInRecord.createBy = userCheckInRecord.createBy;
    palAppUserCheckInRecord.updateBy = userCheckInRecord.updateBy;
    return removeUndefinedProperties(palAppUserCheckInRecord);
  }
}
