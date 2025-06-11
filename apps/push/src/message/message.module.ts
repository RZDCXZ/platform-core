import { BullModule } from "@nestjs/bull";
import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";
import { ChannelModule } from "src/channel/channel.module";
import { JOB_SEND_MESSAGE } from "src/config/constants";
import { DeliveryRecordModule } from "src/delivery-record/delivery-record.module";
import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";
import { RecipientModule } from "src/recipient/recipient.module";
import { SMSTemplateModule } from "src/sms-template/sms-template.module";

import { Message, MessageSchema } from "./entities/message.entity";
import { MessageController } from "./message.controller";
import { MessageService } from "./message.service";
import { SendMessageProcessor } from "./send-message.processor";
import { SendMessageScheduleService } from "./send-message.schedule.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Message.name,
        schema: MessageSchema,
      },
    ]),
    ProjectModule,
    ProviderModule,
    AuthClientModule,
    ChannelModule,
    SMSTemplateModule,
    RecipientModule,
    forwardRef(() => DeliveryRecordModule),
    BullModule.registerQueue({
      name: JOB_SEND_MESSAGE,
    }),
  ],
  controllers: [MessageController],
  providers: [MessageService, SendMessageScheduleService, SendMessageProcessor],
  exports: [MessageService],
})
export class MessageModule {}
