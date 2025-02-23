import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { JobController } from './job.controller';
import { JobProcessor } from './job.processor';
import { JobService } from './job.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'job-queue',
    }),
    BullBoardModule.forFeature({
      name: 'job-queue',
      adapter: BullMQAdapter,
    }),
  ],
  controllers: [JobController],
  providers: [JobService, JobProcessor],
})
export class JobModule {}
