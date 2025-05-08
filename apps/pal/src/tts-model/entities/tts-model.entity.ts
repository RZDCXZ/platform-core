import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export class TtsModelSecrets {
  secrets: string;
}

@Schema()
export class TtsModelDoc {
  /**
   * 声音模型名称
   */
  @IsString()
  @Prop()
  name: string;

  /**
   * 供应商
   */
  @IsString()
  @Prop()
  vendor: string;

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

export const TtsModelSchema = helper(SchemaFactory.createForClass(TtsModelDoc));
export class TtsModel extends IntersectionType(TtsModelDoc, MongoEntity) {}
export type TtsModelDocument = TtsModel & Document;
