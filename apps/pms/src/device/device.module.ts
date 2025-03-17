import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DeviceSeriesModule } from 'src/device-series';
import { PortalClientModule } from 'src/portal-client';
import { ResellerModule } from 'src/reseller';
import { StockTxnModule } from 'src/stock-txn';

import { DeviceBatchBoundProcessor } from './device-batch-bound.processor';
import { DeviceController } from './device.controller';
import { DeviceService } from './device.service';
import { Device, DeviceSchema } from './entities/device.entity';
import { ErpSyncProcessor } from './erp-sync.processor';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Device.name, schema: DeviceSchema }]),
    BullModule.registerQueue({
      name: 'device-batch-bound',
    }),
    BullModule.registerQueue({
      name: 'erp-sync',
    }),
    StockTxnModule,
    ResellerModule,
    DeviceSeriesModule,
    PortalClientModule,
  ],
  controllers: [DeviceController],
  providers: [DeviceService, DeviceBatchBoundProcessor, ErpSyncProcessor],
  exports: [DeviceService],
})
export class DeviceModule {}
