import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MarkdownContent } from "src/markdown-content";
import { MongoEntity } from "src/mongo";

import { BaseWebsiteContentDoc } from "./website-content.entity";

@Schema()
export class UserAgreementPageDoc extends BaseWebsiteContentDoc {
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
