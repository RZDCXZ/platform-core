import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

import { SortFields } from "../../common/sort";

@SortFields(["displayOrder"])
export class AchievementTypeBaseDoc {
  /**
   * 分类名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, required: true, description: "成就名" })
  name!: string;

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
