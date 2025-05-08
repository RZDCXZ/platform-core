import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CharacterModule } from "src/character";
import { ChatTopicModule } from "src/chat-topic";

import { Trigger, TriggerSchema } from "./entities/trigger.entity";
import { TriggerController } from "./trigger.controller";
import { TriggerService } from "./trigger.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Trigger.name,
        schema: TriggerSchema,
      },
    ]),
    CharacterModule,
    ChatTopicModule,
  ],
  controllers: [TriggerController],
  providers: [TriggerService],
  exports: [TriggerService],
})
export class TriggerModule {}
