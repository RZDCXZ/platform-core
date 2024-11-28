import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { AiotClientModule } from 'src/aiot-client';
import {
  Character,
  CharacterSchema,
} from 'src/character/entities/character.entity';
import { DeviceLog, DeviceLogModule, DeviceLogSchema } from 'src/device-log';

import { DataAggregationController } from './data-aggregation.controller';
import { DataAggregationService } from './data-aggregation.service';
import {
  HourlyCharAgg,
  HourlyCharAggSchema,
} from './entities/hourly-character-aggregate.entity';
import { HourlyCharAggProcessor } from './hourly-char-agg-processor';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: HourlyCharAgg.name, schema: HourlyCharAggSchema },
      { name: Character.name, schema: CharacterSchema },
      { name: DeviceLog.name, schema: DeviceLogSchema },
    ]),
    DeviceLogModule,
    AiotClientModule,
    BullModule.registerQueue({
      name: 'hourly-char-agg-actions',
    }),
  ],
  controllers: [DataAggregationController],
  providers: [DataAggregationService, HourlyCharAggProcessor],
  exports: [DataAggregationService],
})
export class DataAggregationModule {}
