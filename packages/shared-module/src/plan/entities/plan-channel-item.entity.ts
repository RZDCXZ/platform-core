import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty, IsString } from "class-validator";

import { PlanChannel } from "./enums";

@Schema({ _id: false })
export class PlanChannelItemDoc {
  /**
   * 支付渠道
   */
  @IsNotEmpty()
  @IsEnum(PlanChannel)
  @ApiProperty({
    enum: PlanChannel,
    enumName: "PlanChannel",
    description: "支付渠道",
    required: true,
  })
  @Prop()
  channel!: PlanChannel;

  /**
   * 应用信息
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "应用信息",
    required: true,
  })
  config!: string;
}

export const PlanChannelItemSchema =
  SchemaFactory.createForClass(PlanChannelItemDoc);
export class PlanChannelItem extends PlanChannelItemDoc {}
