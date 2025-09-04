import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Character } from "src/character/entities/character.entity";
import { MediaAssets } from "src/common/media-assets.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

@Schema()
export class FigurineDoc extends MongoBaseDoc {
  /**
   * 角色ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Character.name,
    autopopulate: true,
  })
  character: Character;

  /**
   * 形象
   */
  @IsOptional()
  @Prop({ type: MediaAssets })
  figure?: MediaAssets;

  /**
   * 封面
   */
  @IsOptional()
  @Prop({ type: MediaAssets })
  cover?: MediaAssets;

  /**
   * 头像
   */
  @IsOptional()
  @Prop({ type: MediaAssets })
  avatar?: MediaAssets;

  /**
   * 小塑像名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;
}

export const FigurineSchema = helper(SchemaFactory.createForClass(FigurineDoc));
export class Figurine extends IntersectionType(FigurineDoc, MongoEntity) {}
export type FigurineDocument = Figurine & Document;

// auto populate
FigurineSchema.plugin(autopopulate);
