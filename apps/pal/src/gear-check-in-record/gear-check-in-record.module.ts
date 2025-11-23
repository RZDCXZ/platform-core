import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { AuthClientModule } from "src/auth-client";
import { DeviceLogModule } from "src/device-log";
import { MembershipModule } from "src/membership";
import { UserModule } from "src/user";
import { VirtualDeviceModule } from "src/virtual-device";

import {
  GearCheckInRecord,
  GearCheckInRecordSchema,
} from "./entities/gear-check-in-record.entity";
import { GearCheckInRecordController } from "./gear-check-in-record.controller";
import { GearCheckInRecordService } from "./gear-check-in-record.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: GearCheckInRecord.name,
        schema: GearCheckInRecordSchema,
      },
    ]),
    VirtualDeviceModule,
    AuthClientModule,
    AiotClientModule,
    UserModule,
    forwardRef(() => MembershipModule),
    DeviceLogModule,
  ],
  controllers: [GearCheckInRecordController],
  providers: [GearCheckInRecordService],
  exports: [GearCheckInRecordService],
})
export class GearCheckInRecordModule {}
