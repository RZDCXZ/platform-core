import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_DEVICE_GEN_RECORD } from "src/config/constants";
import { DeviceModule } from "src/device/device.module";
import { DeviceMfr, DeviceMfrModule, DeviceMfrSchema } from "src/device-mfr";
import {
  DeviceSeller,
  DeviceSellerModule,
  DeviceSellerSchema,
} from "src/device-seller";
import {
  DeviceSeries,
  DeviceSeriesModule,
  DeviceSeriesSchema,
} from "src/device-series";
import {
  MIITLicense,
  MIITLicenseSchema,
} from "src/miit-license/entities/miit-license.entity";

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
      {
        name: DeviceGenRecord.name,
        schema: DeviceGenRecordSchema,
      },
      {
        name: MIITLicense.name,
        schema: MIITLicenseSchema,
      },
      {
        name: DeviceSeries.name,
        schema: DeviceSeriesSchema,
      },
      {
        name: DeviceMfr.name,
        schema: DeviceMfrSchema,
      },
      {
        name: DeviceSeller.name,
        schema: DeviceSellerSchema,
      },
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
