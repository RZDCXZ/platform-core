import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsHexColor, IsNotEmpty, IsString } from "class-validator";

@Schema({ _id: false })
export class ContentDoc {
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
  @IsHexColor()
  @Prop()
  @ApiProperty({
    type: String,
    description: "颜色",
    required: true,
  })
  color!: string;
}

export const ContentSchema = SchemaFactory.createForClass(ContentDoc);
export class Content extends ContentDoc {}
