import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum TunedLLMType {
  IP = "IP",
  PRESET = "PRESET",
}

export class TunedLLMSecrets {
  secrets: string;
}

@Schema()
export class TunedLLMDoc {
  /**
   * 预训练模型名称
   */
  @IsString()
  @Prop()
  name: string;

  /**
   * 预训练模型唯一 key
   */
  @IsNotEmpty()
  @IsString()
  @Prop({ unique: true })
  key: string;

  /**
   * 大模型
   */
  @IsString()
  @Prop()
  llm: string;

  /**
   * 驱动程序
   */
  @IsString()
  @Prop()
  driver: string;

  /**
   * 配置参数
   */
  @IsString()
  @Prop()
  parameter: string;

  /**
   * 敏感数据
   */
  @IsString()
  @ApiProperty({
    type: String,
    writeOnly: true,
  })
  @Prop({
    type: String,
    select: false,
  })
  secrets: string;
}

export const TunedLLMSchema = helper(SchemaFactory.createForClass(TunedLLMDoc));
export class TunedLLM extends IntersectionType(TunedLLMDoc, MongoEntity) {}
export type TunedLLMDocument = TunedLLM & Document;
