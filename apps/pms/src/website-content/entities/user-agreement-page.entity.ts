import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsString } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MarkdownContent } from "src/markdown-content";
import { MongoEntity } from "src/mongo";

@Schema()
export class UserAgreementPageDoc {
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
export const UserAgreementPageSchema = helper(
  SchemaFactory.createForClass(UserAgreementPageDoc),
);
export class UserAgreementPage extends IntersectionType(
  UserAgreementPageDoc,
  MongoEntity,
) {}
export type UserAgreementPageDocument = UserAgreementPage & Document;

UserAgreementPageSchema.plugin(autopopulate);
