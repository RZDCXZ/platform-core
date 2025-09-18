import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { MongoBaseDocWithSoftDelete } from "../../common/mongo/mongo.entity";

export enum DevicePlatform {
  IOS = "iOS",
  ANDROID = "Android",
  HARMONYOS = "HarmonyOS",
}

export class UserDeviceBaseDoc extends MongoBaseDocWithSoftDelete {
  /**
   * 推送令牌 如极光RID
   */
  @ApiProperty({
    type: String,
    description: "设备Token",
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @Prop()
  deviceToken!: string;

  /**
   * 设备型号信息
   */
  @ApiProperty({
    type: String,
    description: "设备型号",
    required: false,
  })
  @IsOptional()
  @IsString()
  @Prop()
  deviceModel?: string;

  /**
   * 最后活跃时间
   */
  @ApiProperty({
    type: Date,
    description: "最后活跃时间",
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  lastActiveTime?: Date;
}
