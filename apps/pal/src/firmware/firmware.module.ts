import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Firmware, FirmwareSchema } from "./entities/firmware.entity";
import { FirmwareController } from "./firmware.controller";
import { FirmwareService } from "./firmware.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Firmware.name, schema: FirmwareSchema },
    ]),
  ],
  controllers: [FirmwareController],
  providers: [FirmwareService],
  exports: [FirmwareService],
})
export class FirmwareModule {}
