import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";
import { DeliveryRecordModule } from "src/delivery-record/delivery-record.module";
import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";

import { Message, MessageSchema } from "./entities/message.entity";
import { MessageController } from "./message.controller";
import { MessageService } from "./message.service";

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Message.name, schema: MessageSchema }]),
    ProjectModule,
    ProviderModule,
    AuthClientModule,
    forwardRef(() => DeliveryRecordModule),
  ],
  controllers: [MessageController],
  providers: [MessageService],
  exports: [MessageService],
})
export class MessageModule {}
