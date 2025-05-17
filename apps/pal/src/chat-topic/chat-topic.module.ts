import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { MqttModule } from "src/mqtt";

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
    ]),
    MqttModule,
  ],
  controllers: [ChatTopicController],
  providers: [ChatTopicService, ChatTopicListener],
  exports: [ChatTopicService],
})
export class ChatTopicModule {}
