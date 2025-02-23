import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class TaskService {
  constructor(@InjectQueue('task-queue') private taskQueue: Queue) {}

  async addJob(data: any) {
    const job = await this.taskQueue.add('task', data);
    return { jobId: job.id };
  }

  async onModuleInit() {
    // 相同 jobId 只会添加一次
    await this.taskQueue.add(
      'task',
      { message: 'Hello, world!' },
      {
        jobId: 'once-task',
      },
    );
  }
}
