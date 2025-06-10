import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from "class-validator";

export enum ResetPeriod {
  DAY = "DAY",
  MONTH = "MONTH",
  NEVER = "NEVER",
}

export class BaseChannelConfig {
  /**
   * 是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;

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
  @IsOptional()
  @IsNumber()
  @Prop()
  used?: number;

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
