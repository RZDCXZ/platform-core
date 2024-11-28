import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import { AuthClientModule } from 'src/auth-client';
import { Device, DeviceSchema } from 'src/device';
import { DeviceSeller, DeviceSellerSchema } from 'src/device-seller';
import { PalClientModule } from 'src/pal-client';
import { ProductModule } from 'src/product';
import { Reseller, ResellerSchema } from 'src/reseller';

import {
  StockHourlySnapshot,
  StockHourlySnapshotSchema,
} from './entities/stock-hourly-snapshot.entity';
import { WorkController } from './work.controller';
import { WorkService } from './work.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: StockHourlySnapshot.name,
        schema: StockHourlySnapshotSchema,
      },
      {
        name: Device.name,
        schema: DeviceSchema,
      },
      { name: Reseller.name, schema: ResellerSchema },
      { name: DeviceSeller.name, schema: DeviceSellerSchema },
    ]),
    AiotClientModule,
    PalClientModule,
    AuthClientModule,
    ProductModule,
  ],
  controllers: [WorkController],
  providers: [WorkService],
  exports: [WorkService],
})
export class WorkModule {}
