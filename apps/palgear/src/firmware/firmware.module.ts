import { Module } from "@nestjs/common";

import { AiotClientModule } from "src/aiot-client";
import { PalClientModule } from "src/pal-client";

import { FirmwareController } from "./firmware.controller";
import { FirmwareService } from "./firmware.service";

@Module({
  imports: [PalClientModule, AiotClientModule],
  providers: [FirmwareService],
  controllers: [FirmwareController],
  exports: [FirmwareService],
})
export class FirmwareModule {}
