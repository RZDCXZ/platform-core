import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { MqttModule } from "src/mqtt";
import { Trigger, TriggerSchema } from "src/trigger/entities/trigger.entity";

import { ChatTopicController } from "./chat-topic.controller";
import { ChatTopicListener } from "./chat-topic.listener";
import { ChatTopicService } from "./chat-topic.service";
import { ChatTopic, ChatTopicSchema } from "./entities/chat-topic.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ChatTopic.name,
        schema: ChatTopicSchema,
      },
      {
        name: Trigger.name,
        schema: TriggerSchema,
      },
    ]),
    MqttModule,
  ],
  controllers: [ChatTopicController],
  providers: [ChatTopicService, ChatTopicListener],
  exports: [ChatTopicService],
})
export class ChatTopicModule {}
