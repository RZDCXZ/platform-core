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
export class HighlightWordDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "词语",
    required: true,
  })
  word!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "unicode图标",
    required: true,
  })
  unicodeIcon!: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "图标URL",
    required: true,
  })
  iconUrl!: string;

  @IsNotEmpty()
  @IsHexColor()
  @Prop()
  @ApiProperty({
    type: String,
    description: "颜色",
    required: true,
  })
  color!: string;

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
}

export const HighlightWordSchema =
  SchemaFactory.createForClass(HighlightWordDoc);
export class HighlightWord extends HighlightWordDoc {}
