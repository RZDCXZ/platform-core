import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsHexColor,
  IsNotEmpty,
  IsNumber,
  IsString,
  Min,
} from "class-validator";

@Schema({ _id: false })
export class EmotionStatDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "标题",
    required: true,
  })
  title!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "内容",
    required: true,
  })
  content!: string;

  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "百分比",
    required: true,
  })
  percent!: number;

  @IsNotEmpty()
  @IsHexColor()
  @Prop()
  @ApiProperty({
    type: String,
    description: "颜色",
    required: true,
  })
  color!: string;
}

export const EmotionStatSchema = SchemaFactory.createForClass(EmotionStatDoc);
export class EmotionStat extends EmotionStatDoc {}
