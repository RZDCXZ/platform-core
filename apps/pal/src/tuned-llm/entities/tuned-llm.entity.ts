import { Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { TunedLLMBaseDoc } from "@repo/shared-module/tuned-llm/entities/tuned-llm.entity";
import { Document } from "mongoose";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";

export enum TunedLLMType {
  IP = "IP",
  PRESET = "PRESET",
}

export class TunedLLMSecrets {
  secrets: string;
}

@Schema()
export class TunedLLMDoc extends TunedLLMBaseDoc {}

export const TunedLLMSchema = helper(SchemaFactory.createForClass(TunedLLMDoc));
export class TunedLLM extends IntersectionType(TunedLLMDoc, MongoEntity) {}
export type TunedLLMDocument = TunedLLM & Document;

TunedLLMSchema.index(
  {
    key: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      key: {
        $exists: true,
        $type: "string",
      },
    },
  },
);
