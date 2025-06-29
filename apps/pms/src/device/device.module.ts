import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_DEVICE_BATCH_BOUND, JOB_ERP_SYNC } from "src/config/constants";
import { DeviceSeriesModule } from "src/device-series";
import { PortalClientModule } from "src/portal-client";
import { ResellerModule } from "src/reseller";
import { StockTxnModule } from "src/stock-txn";

import { DeviceBatchBoundProcessor } from "./device-batch-bound.processor";
import { DeviceController } from "./device.controller";
import { DeviceScheduleService } from "./device.schedule.service";
import { DeviceService } from "./device.service";
import { Device, DeviceSchema } from "./entities/device.entity";
import { ErpSyncProcessor } from "./erp-sync.processor";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Device.name,
        schema: DeviceSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_DEVICE_BATCH_BOUND,
    }),
    BullModule.registerQueue({
      name: JOB_ERP_SYNC,
    }),
    StockTxnModule,
    ResellerModule,
    DeviceSeriesModule,
    PortalClientModule,
  ],
  controllers: [DeviceController],
  providers: [
    DeviceService,
    DeviceBatchBoundProcessor,
    DeviceScheduleService,
    ErpSyncProcessor,
  ],
  exports: [
    DeviceService,
    MongooseModule.forFeature([
      {
        name: Device.name,
        schema: DeviceSchema,
      },
    ]),
  ],
})
export class DeviceModule {}
