import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNotEmpty } from "class-validator";

/**
 * 内容适度
 */
@Schema({ _id: false })
export class ModerationDoc {
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  @ApiProperty({
    type: Boolean,
    description: "是否被标记",
    required: true,
  })
  flagged!: boolean;
}

export const ModerationSchema = SchemaFactory.createForClass(ModerationDoc);
export class Moderation extends ModerationDoc {}
