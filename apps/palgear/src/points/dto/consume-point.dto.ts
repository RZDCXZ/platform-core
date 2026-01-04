import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
} from "class-validator";

export const consumePointTypes = ["GEAR_GAME_CONSUME"] as const;
export type ConsumePointType = (typeof consumePointTypes)[number];

export class ConsumePointDto {
  /**
   * 消费类型
   */
  @IsNotEmpty()
  @IsIn(consumePointTypes)
  @ApiProperty({
    enum: consumePointTypes,
    enumName: "ConsumePointType",
    description: "消费类型，目前仅支持 GEAR_GAME_CONSUME",
  })
  type: ConsumePointType;

  /**
   * 消耗积分数量
   */
  @IsNotEmpty()
  @IsNumber()
  @IsInt()
  @IsPositive()
  @Type(() => Number)
  @ApiProperty({
    description: "消耗积分数量（正整数）",
    example: 5,
  })
  amount: number;

  /**
   * 消费描述
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    description: "消费描述，在积分记录中展示",
    example: "游戏消费",
    required: false,
  })
  description?: string;
}

