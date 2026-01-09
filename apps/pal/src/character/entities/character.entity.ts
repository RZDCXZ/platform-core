import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { CharacterBaseDoc } from "@repo/shared-module/character/entities/character.entity";
import { IsMongoId, IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Label } from "src/label/entities/label.entity";
import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";
import { Tag } from "src/tag";
import { TunedLLM } from "src/tuned-llm/entities/tuned-llm.entity";
import { Voice } from "src/voice";

export { CharacterType } from "@repo/shared-module/character/entities/enums";

@Schema()
@SortFields(["deviceNum", "displayOrder"])
export class CharacterDoc extends CharacterBaseDoc {
  /**
   * 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Tag.name,
        autopopulate: true,
      },
    ],
  })
  tags?: Tag[];

  /**
   * 预训练大模型
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLM?: TunedLLM;

  /**
   * 大模型(备用)
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLMBackup?: TunedLLM;

  /**
   * 声音资源
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Voice.name,
    autopopulate: true,
  })
  voice?: Voice;

  /**
   * 声音资源
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: Voice.name,
    autopopulate: true,
  })
  voiceBackup?: Voice;

  /**
   * label
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop({
    type: [
      {
        type: SchemaTypes.ObjectId,
        ref: Label.name,
        autopopulate: true,
      },
    ],
  })
  labels?: Label[];
}

export const CharacterSchema = helper(
  SchemaFactory.createForClass(CharacterDoc),
);
export class Character extends IntersectionType(CharacterDoc, MongoEntity) {}
export type CharacterDocument = Character & Document;

// auto populate
CharacterSchema.plugin(autopopulate);
