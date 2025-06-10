import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsNumber } from "class-validator";

import { ResetPeriod } from "./channel-config/base-channel-config.entity";
import { ChannelType } from "./channel-config/channel-config.entity";

export class Quotas {
  /**
   * 渠道类型
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  type!: ChannelType;

  /**
   * 限制配置
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  limit!: number;

  /**
   * 已使用数量
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  used!: number;

  /**
   * 重置周期
   */
  @IsNotEmpty()
  @IsEnum(ResetPeriod)
  @ApiProperty({
    enum: ResetPeriod,
    enumName: "ResetPeriod",
  })
  @Prop()
  reset!: ResetPeriod;
}
