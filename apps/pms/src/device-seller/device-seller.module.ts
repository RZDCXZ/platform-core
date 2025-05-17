import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CounterModule } from "src/counter";

import { DeviceSellerController } from "./device-seller.controller";
import { DeviceSellerService } from "./device-seller.service";
import {
  DeviceSeller,
  DeviceSellerSchema,
} from "./entities/device-seller.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DeviceSeller.name,
        schema: DeviceSellerSchema,
      },
    ]),
    CounterModule,
  ],
  controllers: [DeviceSellerController],
  providers: [DeviceSellerService],
  exports: [DeviceSellerService],
})
export class DeviceSellerModule {}
