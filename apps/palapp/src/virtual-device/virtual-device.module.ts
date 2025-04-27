import { Module } from "@nestjs/common";

import { AiotClientModule } from "src/aiot-client";
import { PalClientModule } from "src/pal-client";

import { VirtualDeviceController } from "./virtual-device.controller";
import { VirtualDeviceService } from "./virtual-device.service";

@Module({
  imports: [PalClientModule, AiotClientModule],
  controllers: [VirtualDeviceController],
  providers: [VirtualDeviceService],
  exports: [VirtualDeviceService],
})
export class VirtualDeviceModule {}
