import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { BullBoardModule } from '@bull-board/nestjs';
import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';

import { TaskProcessor } from './task.processor';
import { TaskService } from './task.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'task-queue',
    }),
    BullBoardModule.forFeature({
      name: 'task-queue',
      adapter: BullMQAdapter,
    }),
  ],
  providers: [TaskService, TaskProcessor],
})
export class TaskModule {}
