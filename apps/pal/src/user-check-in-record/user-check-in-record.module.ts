import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { DeviceLogModule } from "src/device-log";
import { MembershipModule } from "src/membership";
import { UserModule } from "src/user";

import {
  UserCheckInRecord,
  UserCheckInRecordSchema,
} from "./entities/user-check-in-record.entity";
import { UserCheckInRecordController } from "./user-check-in-record.controller";
import { UserCheckInRecordService } from "./user-check-in-record.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: UserCheckInRecord.name,
        schema: UserCheckInRecordSchema,
      },
    ]),
    UserModule,
    forwardRef(() => MembershipModule),
    DeviceLogModule,
  ],
  controllers: [UserCheckInRecordController],
  providers: [UserCheckInRecordService],
  exports: [UserCheckInRecordService],
})
export class UserCheckInRecordModule {}
