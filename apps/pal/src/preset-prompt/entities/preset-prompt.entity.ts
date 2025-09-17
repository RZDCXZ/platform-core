import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { PresetPromptBaseDoc } from "@repo/shared-module/preset-prompt/entities/preset-prompt.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

@Schema()
export class PresetPromptDoc extends PresetPromptBaseDoc {}

export const PresetPromptSchema = helper(
  SchemaFactory.createForClass(PresetPromptDoc),
);
export class PresetPrompt extends IntersectionType(
  PresetPromptDoc,
  MongoEntity,
) {}
export type PresetPromptDocument = PresetPrompt & Document;
