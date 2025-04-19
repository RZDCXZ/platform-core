import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_DEVICE_GEN_RECORD } from "src/config/constants";
import { DeviceMfrModule } from "src/device-mfr";
import { DeviceSellerModule } from "src/device-seller";
import { DeviceSeriesModule } from "src/device-series";
// eslint-disable-next-line import/order
import { DeviceModule } from "src/device/device.module";

import { DeviceGenRecordController } from "./device-gen-record.controller";
import { DeviceGenRecordProcessor } from "./device-gen-record.processor";
import { DeviceGenRecordService } from "./device-gen-record.service";
import {
  DeviceGenRecord,
  DeviceGenRecordSchema,
} from "./entities/device-gen-record.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DeviceGenRecord.name, schema: DeviceGenRecordSchema },
    ]),
    BullModule.registerQueue({
      name: JOB_DEVICE_GEN_RECORD,
    }),
    DeviceSeriesModule,
    DeviceSellerModule,
    DeviceMfrModule,
    DeviceModule,
  ],
  controllers: [DeviceGenRecordController],
  providers: [DeviceGenRecordService, DeviceGenRecordProcessor],
  exports: [DeviceGenRecordService],
})
export class DeviceGenRecordModule {}
