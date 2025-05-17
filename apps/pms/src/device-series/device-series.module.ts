import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CounterModule } from "src/counter";

import { DeviceSeriesController } from "./device-series.controller";
import { DeviceSeriesService } from "./device-series.service";
import {
  DeviceSeries,
  DeviceSeriesSchema,
} from "./entities/device-series.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DeviceSeries.name,
        schema: DeviceSeriesSchema,
      },
    ]),
    CounterModule,
  ],
  controllers: [DeviceSeriesController],
  providers: [DeviceSeriesService],
  exports: [DeviceSeriesService],
})
export class DeviceSeriesModule {}
