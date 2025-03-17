import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import { AuthClientModule } from 'src/auth-client';
import { Device, DeviceSchema } from 'src/device';
import { DeviceMfr, DeviceMfrSchema } from 'src/device-mfr';
import { DeviceSeller, DeviceSellerSchema } from 'src/device-seller';
import { DeviceSeries, DeviceSeriesSchema } from 'src/device-series';
import { PalClientModule } from 'src/pal-client';
import { Reseller, ResellerSchema } from 'src/reseller';

import { DataAggregationController } from './data-aggregation.controller';
import { DataAggregationService } from './data-aggregation.service';
import {
  StockSnapshot,
  StockSnapshotSchema,
} from './entities/stock-snapshot.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: StockSnapshot.name,
        schema: StockSnapshotSchema,
      },
      {
        name: Device.name,
        schema: DeviceSchema,
      },
      {
        name: DeviceMfr.name,
        schema: DeviceMfrSchema,
      },
      {
        name: DeviceSeries.name,
        schema: DeviceSeriesSchema,
      },
      { name: DeviceSeller.name, schema: DeviceSellerSchema },
      {
        name: Reseller.name,
        schema: ResellerSchema,
      },
    ]),
    AiotClientModule,
    PalClientModule,
    AuthClientModule,
  ],
  controllers: [DataAggregationController],
  providers: [DataAggregationService],
  exports: [DataAggregationService],
})
export class DataAggregationModule {}
