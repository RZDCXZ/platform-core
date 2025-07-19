import { Module } from "@nestjs/common";

import { PushClientModule } from "src/push-client";

import { UserDeviceController } from "./user-device.controller";
import { UserDeviceService } from "./user-device.service";

@Module({
  imports: [PushClientModule],
  controllers: [UserDeviceController],
  providers: [UserDeviceService],
})
export class UserDeviceModule {}
