import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { UserPointUpdateType } from "src/device-log/entities/payload-user-point-updated.entity";

export class UpdatePointDto {
  /**
   * 积分分数
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  amount: number;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(UserPointUpdateType)
  @ApiProperty({
    enum: UserPointUpdateType,
    enumName: "PointUpdateType",
  })
  type: UserPointUpdateType;

  /**
   * 用户打卡记录 id
   */
  @IsOptional()
  @IsMongoId()
  userCheckInRecordId?: string;

  /**
   * 设备打卡记录 id
   */
  @IsOptional()
  @IsMongoId()
  gearCheckInRecordId?: string;

  /**
   * 消费描述
   */
  @IsOptional()
  @IsString()
  description?: string;
}
