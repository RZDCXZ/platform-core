import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AiotClientModule } from "src/aiot-client";
import { AuthClientModule } from "src/auth-client";
import {
  Character,
  CharacterSchema,
} from "src/character/entities/character.entity";
import { DeviceLog, DeviceLogModule, DeviceLogSchema } from "src/device-log";

import { DataAggregationController } from "./data-aggregation.controller";
import { DataAggregationService } from "./data-aggregation.service";
import {
  HourlyCharAgg,
  HourlyCharAggSchema,
} from "./entities/hourly-character-aggregate.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: HourlyCharAgg.name,
        schema: HourlyCharAggSchema,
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
  ],
  controllers: [DataAggregationController],
  providers: [DataAggregationService],
  exports: [DataAggregationService],
})
export class DataAggregationModule {}
