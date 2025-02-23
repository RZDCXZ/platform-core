import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class CronService implements OnModuleInit {
  constructor(@InjectQueue('cron-queue') private cronQueue: Queue) {}

  async onModuleInit() {
    // 添加定时任务，每分钟执行一次
    await this.cronQueue.add(
      'minute-task',
      { timestamp: new Date() },
      { repeat: { pattern: '* * * * *' } },
    );

    // 添加定时任务，每小时执行一次
    await this.cronQueue.add(
      'hourly-task',
      { timestamp: new Date() },
      { repeat: { pattern: '0 * * * *' } },
    );
  }

  async getJobs() {
    return await this.cronQueue.getJobSchedulers();
  }

  async removeJob(key: string) {
    await this.cronQueue.removeJobScheduler(key);
    return { message: `Job ${key} removed successfully` };
  }
}
