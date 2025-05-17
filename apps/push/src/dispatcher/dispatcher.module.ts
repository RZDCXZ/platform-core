import { Module } from "@nestjs/common";

import { DeliveryRecordModule } from "src/delivery-record/delivery-record.module";
import { MessageModule } from "src/message/message.module";
import { ProviderModule } from "src/provider/provider.module";

import { EmailNodeMailerAdapter } from "./adapters/email-node-mailer.adapter";
import { EmailPostmarkAdapter } from "./adapters/email-postmark.adapter copy";
import { SmsAliyunAdapter } from "./adapters/sms-aliyun.adapter";
import { SmsHuoshanyunAdapter } from "./adapters/sms-huoshanyun.adapter";
import { DispatcherService } from "./dispatcher.service";

const adapters = [
  SmsAliyunAdapter,
  SmsHuoshanyunAdapter,
  EmailNodeMailerAdapter,
  EmailPostmarkAdapter,
];

@Module({
  imports: [DeliveryRecordModule, MessageModule, ProviderModule],
  providers: [
    DispatcherService,
    ...adapters,
    {
      provide: "MESSAGE_ADAPTERS",
      useFactory: (...instances: any[]) => instances,
      inject: adapters,
    },
  ],
  exports: [DispatcherService],
})
export class DispatcherModule {}
