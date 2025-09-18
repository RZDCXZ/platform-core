import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { FigurineBaseDoc } from "@repo/shared-module/figurine/entities/figurine.entity";
import { IsMongoId, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Character } from "src/character/entities/character.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class FigurineDoc extends FigurineBaseDoc {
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
