import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AchievementProgressModule } from "src/achievement-progress";
import { JOB_PUBLISH_MSG_FOLLOW_UP } from "src/config/constants";
import { InboxMessageModule } from "src/inbox-message";
import { ReportModule } from "src/report";
import { UserModule } from "src/user";

import {
  PublishMessage,
  PublishMessageSchema,
} from "./entities/publish-message.entity";
import { PublishMessageController } from "./publish-message.controller";
import { PublishMessageProcessor } from "./publish-message.processor";
import { PublishMessageService } from "./publish-message.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: PublishMessage.name,
        schema: PublishMessageSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_PUBLISH_MSG_FOLLOW_UP,
    }),
    ReportModule,
    AchievementProgressModule,
    UserModule,
    InboxMessageModule,
  ],
  controllers: [PublishMessageController],
  providers: [PublishMessageService, PublishMessageProcessor],
  exports: [PublishMessageService],
})
export class PublishMessageModule {}
