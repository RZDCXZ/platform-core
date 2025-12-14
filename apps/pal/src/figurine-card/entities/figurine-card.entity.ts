import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { FigurineCardBaseDoc } from "@repo/shared-module/figurine-card/entities/figurine-card.entity";
import {
  IsMongoId,
  IsNotEmpty,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Figurine } from "src/figurine";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntityWithSoftDelete } from "src/mongo";
@Schema()
export class FigurineCardDoc extends FigurineCardBaseDoc {
  /**
   * figurine ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Figurine.name,
    autopopulate: true,
  })
  figurine: Figurine;
}

export const FigurineCardSchema = helper(
  SchemaFactory.createForClass(FigurineCardDoc),
);
export class FigurineCard extends IntersectionType(
  FigurineCardDoc,
  MongoEntityWithSoftDelete,
) {}
export type FigurineCardDocument = FigurineCard & Document;

// auto populate
FigurineCardSchema.plugin(autopopulate);
