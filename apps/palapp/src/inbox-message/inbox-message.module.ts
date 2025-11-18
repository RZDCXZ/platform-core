import { Module } from "@nestjs/common";

import { PushClientModule } from "src/push-client";

import { InboxMessageController } from "./inbox-message.controller";
import { InboxMessageService } from "./inbox-message.service";

@Module({
  imports: [PushClientModule],
  controllers: [InboxMessageController],
  providers: [InboxMessageService],
})
export class InboxMessageModule {}
