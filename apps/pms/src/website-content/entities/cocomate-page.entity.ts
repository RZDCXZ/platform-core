import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsOptional, IsString } from "class-validator";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema({ _id: false })
export class CocomateDoc {
  @IsOptional()
  @IsString()
  @Prop()
  videoUrl?: string;
}

export const CocomateSchema = SchemaFactory.createForClass(CocomateDoc);
export class Cocomate extends CocomateDoc {}

@Schema({ strict: false })
export class CocomatePageDoc extends BaseWebsiteContentDoc {
  @IsOptional()
  @Type(() => Cocomate)
  @Prop({ type: CocomateSchema })
  hero?: Cocomate;
}

export const CocomatePageSchema = helper(
  SchemaFactory.createForClass(CocomatePageDoc),
);
export class CocomatePage extends IntersectionType(
  CocomatePageDoc,
  MongoEntity,
) {}
export type CocomatePageDocument = CocomatePage & Document;
