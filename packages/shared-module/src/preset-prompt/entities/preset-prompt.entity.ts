import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { SortFields } from "../../common/sort";

@SortFields(["displayOrder"])
export class PresetPromptBaseDoc {
  /**
   * 提示词标题
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "提示词标题",
    required: true,
  })
  title!: string;

  /**
   * 提示词内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "提示词内容",
    required: false,
  })
  prompt?: string;

  /**
   * 提示词图标
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "提示词图标",
    required: false,
  })
  icon?: string;

  /**
   * 展示顺序
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  @ApiProperty({
    type: Number,
    description: "展示顺序",
    required: false,
  })
  displayOrder?: number;
}
