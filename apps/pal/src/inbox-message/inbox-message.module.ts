import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { UserModule } from "src/user";

import {
  InboxMessage,
  InboxMessageSchema,
} from "./entities/inbox-message.entity";
import { InboxMessageController } from "./inbox-message.controller";
import { InboxMessageService } from "./inbox-message.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: InboxMessage.name,
        schema: InboxMessageSchema,
      },
    ]),
    UserModule,
  ],
  controllers: [InboxMessageController],
  providers: [InboxMessageService],
  exports: [InboxMessageService],
})
export class InboxMessageModule {}
