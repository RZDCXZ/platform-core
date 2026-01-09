import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { ChatTopicBaseDoc } from "@repo/shared-module/chat-topic/entities/chat-topic.entity";
import { IsMongoId, IsOptional, IsString } from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Label } from "src/label/entities/label.entity";
import { helper } from "src/lib/mongoose-helper";
import { MongoEntity } from "src/mongo";
import { TunedLLM } from "src/tuned-llm/entities/tuned-llm.entity";

@Schema()
export class ChatTopicDoc extends ChatTopicBaseDoc {
  /**
   * 聊天主题的LLM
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
   * 聊天主题的LLM(备用)
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: String,
    ref: TunedLLM.name,
    autopopulate: true,
  })
  tunedLLMBackup?: TunedLLM;

  /**
   * label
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

export const ChatTopicSchema = helper(
  SchemaFactory.createForClass(ChatTopicDoc),
);
export class ChatTopic extends IntersectionType(ChatTopicDoc, MongoEntity) {}
export type ChatTopicDocument = ChatTopic & Document;

// auto populate
ChatTopicSchema.plugin(autopopulate);
