import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MarkdownContent } from "src/markdown-content";
import { MongoEntity } from "src/mongo";

@Schema()
export class PrivacyPolicyPageDoc {
  @IsNotEmpty()
  @IsString()
  @Prop()
  langCode: string;

  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: String,
    ref: MarkdownContent.name,
    autopopulate: true,
  })
  markdownContent: MarkdownContent;
}
export const PrivacyPolicyPageSchema = helper(
  SchemaFactory.createForClass(PrivacyPolicyPageDoc),
);
export class PrivacyPolicyPage extends IntersectionType(
  PrivacyPolicyPageDoc,
  MongoEntity,
) {}
export type PrivacyPolicyPageDocument = PrivacyPolicyPage & Document;

PrivacyPolicyPageSchema.plugin(autopopulate);
