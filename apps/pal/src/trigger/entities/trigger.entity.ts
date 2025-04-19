import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum TriggerType {
  CHARACTER_SKIN = "CHARACTER_SKIN",
  CHARACTER = "CHARACTER",
  CHAT_TOPIC = "CHAT_TOPIC",
}

@Schema()
export class TriggerDoc {
  /**
   * 唯一key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  key: string;

  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(TriggerType)
  @ApiProperty({ enum: TriggerType, enumName: "TriggerType" })
  @Prop()
  type: TriggerType;

  /**
   * 目标角色
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  target: string;
}

export const TriggerSchema = helper(SchemaFactory.createForClass(TriggerDoc));
export class Trigger extends IntersectionType(TriggerDoc, MongoEntity) {}
export type TriggerDocument = Trigger & Document;
