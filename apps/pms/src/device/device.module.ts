import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DeviceSeriesModule } from 'src/device-series';
import { ResellerModule } from 'src/reseller';
import { StockTxnModule } from 'src/stock-txn';

import { DeviceBatchBoundProcessor } from './device-batch-bound.processor';
import { DeviceController } from './device.controller';
import { DeviceService } from './device.service';
import { Device, DeviceSchema } from './entities/device.entity';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Device.name, schema: DeviceSchema }]),
    BullModule.registerQueue({
      name: 'device-batch-bound',
    }),
    StockTxnModule,
    ResellerModule,
    DeviceSeriesModule,
  ],
  controllers: [DeviceController],
  providers: [DeviceService, DeviceBatchBoundProcessor],
  exports: [DeviceService],
})
export class DeviceModule {}
