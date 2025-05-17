import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { AuthClientModule } from "src/auth-client";
import { MessageModule } from "src/message/message.module";
import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";
import { RecipientModule } from "src/recipient/recipient.module";

import { DeliveryRecordController } from "./delivery-record.controller";
import { DeliveryRecordService } from "./delivery-record.service";
import {
  DeliveryRecord,
  DeliveryRecordSchema,
} from "./entities/delivery-record.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DeliveryRecord.name,
        schema: DeliveryRecordSchema,
      },
    ]),
    forwardRef(() => MessageModule),
    ProjectModule,
    ProviderModule,
    RecipientModule,
    AuthClientModule,
    AiotClientModule,
  ],
  controllers: [DeliveryRecordController],
  providers: [DeliveryRecordService],
  exports: [DeliveryRecordService],
})
export class DeliveryRecordModule {}
