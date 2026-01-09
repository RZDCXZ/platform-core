import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import {
  ChatTopic,
  ChatTopicSchema,
} from "src/chat-topic/entities/chat-topic.entity";

import { TunedLLM, TunedLLMSchema } from "./entities/tuned-llm.entity";
import { TunedLLMController } from "./tuned-llm.controller";
import { TunedLLMService } from "./tuned-llm.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TunedLLM.name,
        schema: TunedLLMSchema,
      },
      {
        name: Character.name,
        schema: CharacterSchema,
      },
      {
        name: ChatTopic.name,
        schema: ChatTopicSchema,
      },
    ]),
  ],
  controllers: [TunedLLMController],
  providers: [TunedLLMService],
  exports: [TunedLLMService],
})
export class TunedLLMModule {}
