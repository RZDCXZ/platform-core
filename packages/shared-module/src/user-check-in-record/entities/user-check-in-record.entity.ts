import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

export enum UserCheckInType {
  DAILY_APP_CHECK_IN = "DAILY_APP_CHECK_IN",
}
export class UserCheckInRecordBaseDoc {
  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  @ApiProperty({ type: String, description: "用户ID", required: true })
  userId!: string;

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
  type!: string;

  /**
   * 打卡时间
   */
  @IsNotEmpty()
  @Prop()
  @ApiProperty({ type: Date, description: "打卡时间", required: true })
  checkInAt!: Date;

  /**
   * 用户来源
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "用户来源", required: false })
  userScope?: string;

  /**
   * 客户端
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "客户端", required: false })
  userAgent?: string;

  /**
   * 打卡IP
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "打卡IP", required: false })
  checkInIp?: string;
}
