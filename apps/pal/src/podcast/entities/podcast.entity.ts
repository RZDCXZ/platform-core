import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { PodcastBaseDoc } from "@repo/shared-module/podcast/entities/podcast.entity";
import { IsMongoId, IsOptional } from "class-validator";
import { Document } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { TunedLLM } from "src/tuned-llm";

@Schema()
export class PodcastDoc extends PodcastBaseDoc {
  /**
   * 使用的大模型
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLM?: TunedLLM;
  /**
   * 大模型(备用)
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLMIdBackup?: TunedLLM;
}

export const PodcastSchema = helper(SchemaFactory.createForClass(PodcastDoc));
export class Podcast extends IntersectionType(PodcastDoc, MongoEntity) {}
export type PodcastDocument = Podcast & Document;

// auto populate
PodcastSchema.plugin(autopopulate);
