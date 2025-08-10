import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Document } from "mongoose";

import { FeedbackBaseDoc } from "@repo/shared-module/feedback/entities/feedback.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export { FeedbackType } from "@repo/shared-module/feedback/entities/feedback.entity";
@Schema()
export class FeedbackDoc extends FeedbackBaseDoc {}

export const FeedbackSchema = helper(SchemaFactory.createForClass(FeedbackDoc));
export class Feedback extends IntersectionType(FeedbackDoc, MongoEntity) {}
export type FeedbackDocument = FeedbackDoc & Document;
