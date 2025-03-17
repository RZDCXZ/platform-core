import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { PalClientModule } from 'src/pal-client';

import { CronController } from './cron.controller';
import { CronProcessor } from './cron.processor';
import { CronService } from './cron.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'cron-queue',
    }),
    BullBoardModule.forFeature({
      name: 'cron-queue',
      adapter: BullMQAdapter,
    }),
    PalClientModule,
  ],
  controllers: [CronController],
  providers: [CronService, CronProcessor],
  exports: [CronService],
})
export class CronModule {}
