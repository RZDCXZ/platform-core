import { ApiProperty } from "@nestjs/swagger";
import {
  IsNotEmpty,
  IsMongoId,
  IsEnum,
  IsOptional,
  IsNumber,
} from "class-validator";

export enum UserPointUpdateType {
  USER_CHECK_IN = "USER_CHECK_IN",
  GEAR_CHECK_IN = "GEAR_CHECK_IN",
  ADJUST = "ADJUST",
  GEAR_GAME_CONSUME = "GEAR_GAME_CONSUME",
}

export class DeviceLogPayloadUserPointUpdated {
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
  @IsEnum(UserPointUpdateType)
  @ApiProperty({
    enum: UserPointUpdateType,
    enumName: "UserPointUpdateType",
  })
  type: string;

  /**
   * 设备ID
   */
  @IsNotEmpty()
  @IsMongoId()
  gearId?: string;

  /**
   * 虚拟设备ID
   */
  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId?: string;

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
   * 积分变动
   */
  @IsOptional()
  @IsNumber()
  amount: number;

  /**
   * 消费描述
   */
  @IsOptional()
  description?: string;
}
