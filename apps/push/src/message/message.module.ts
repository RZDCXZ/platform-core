import { BullModule } from "@nestjs/bull";
import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_SEND_MESSAGE } from "src/config/constants";
import { DeliveryRecordModule } from "src/delivery-record/delivery-record.module";
import {
  DeliveryRecord,
  DeliveryRecordSchema,
} from "src/delivery-record/entities/delivery-record.entity";
import { DeviceModule } from "src/device/device.module";
import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";
import { RecipientModule } from "src/recipient/recipient.module";
import { SMSSignatureModule } from "src/sms-signature/sms-signature.module";
import { SMSTemplateModule } from "src/sms-template/sms-template.module";

import { Message, MessageSchema } from "./entities/message.entity";
import { MessageController } from "./message.controller";
import { MessageService } from "./message.service";
import { SendMessageProcessor } from "./send-message.processor";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Message.name,
        schema: MessageSchema,
      },
      {
        name: DeliveryRecord.name,
        schema: DeliveryRecordSchema,
      },
    ]),
    DeviceModule,
    ProjectModule,
    ProviderModule,
    SMSTemplateModule,
    RecipientModule,
    SMSSignatureModule,
    forwardRef(() => DeliveryRecordModule),
    BullModule.registerQueue({
      name: JOB_SEND_MESSAGE,
    }),
  ],
  controllers: [MessageController],
  providers: [MessageService, SendMessageProcessor],
  exports: [MessageService],
})
export class MessageModule {}
