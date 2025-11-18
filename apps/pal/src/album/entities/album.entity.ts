import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { AlbumBaseDoc } from "@repo/shared-module/album/entities/album.entity";
import { IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Label } from "src/label/entities/label.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

/**
 * 专辑实体
 */
@Schema()
export class AlbumDoc extends AlbumBaseDoc {
  /**
   * 标签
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

export const AlbumSchema = helper(SchemaFactory.createForClass(AlbumDoc));
export class Album extends IntersectionType(AlbumDoc, MongoEntity) {}
export type AlbumDocument = Album & Document;

// auto populate
AlbumSchema.plugin(autopopulate);
