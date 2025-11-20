import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { AuthClientModule } from "src/auth-client";
import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import { CRON_AGGREGATE_HOURLY } from "src/config/constants";
import { DeviceLog, DeviceLogModule, DeviceLogSchema } from "src/device-log";

import { DataAggAggregationService } from "./data-agg.aggregation.service";
import { DataAggController } from "./data-agg.controller";
import { DataAggScheduleService } from "./data-agg.schedule.service";
import { DataAggService } from "./data-agg.service";
import {
  HourlyAggregation,
  HourlyAggregationSchema,
} from "./entities/hourly-aggregation.entity";
import { HourlyAggregationProcessor } from "./hourly-aggregation.processor";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: HourlyAggregation.name,
        schema: HourlyAggregationSchema,
      },
      {
        name: Character.name,
        schema: CharacterSchema,
      },
      {
        name: DeviceLog.name,
        schema: DeviceLogSchema,
      },
    ]),
    DeviceLogModule,
    AuthClientModule,
    AiotClientModule,
    BullModule.registerQueue({
      name: CRON_AGGREGATE_HOURLY,
    }),
  ],
  controllers: [DataAggController],
  providers: [
    DataAggService,
    DataAggScheduleService,
    DataAggAggregationService,
    HourlyAggregationProcessor,
  ],
  exports: [DataAggService, DataAggScheduleService],
})
export class DataAggModule {}
