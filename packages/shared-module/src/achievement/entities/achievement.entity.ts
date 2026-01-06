import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { SortFields } from "../../common/sort";

@SortFields(["displayOrder"])
export class AchievementBaseDoc {
  /**
   * 成就名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, required: true, description: "成就名" })
  name!: string;

  /**
   * 简要介绍
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, required: false, description: "简要介绍" })
  summary?: string;

  /**
   * 详细介绍
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, required: false, description: "详细介绍" })
  detail?: string;

  /**
   * 成就激活时的徽章图片
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    required: false,
    description: "成就激活时的徽章图片",
  })
  badge?: string;

  /**
   * 成就未激活时的徽章图片
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    required: false,
    description: "成就未激活时的徽章图片",
  })
  badgeInactive?: string;

  /**
   * 展示顺序
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  @ApiProperty({ type: Number, required: false, description: "展示顺序" })
  displayOrder?: number;
}
