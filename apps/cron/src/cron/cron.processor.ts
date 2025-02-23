import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('cron-queue')
export class CronProcessor extends WorkerHost {
  private readonly logger = new Logger(CronProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    console.log(`Processing job ${job.id} of type ${job.name}`);
    console.log('Data:', job.data);

    // 模拟一些处理时间
    await new Promise((resolve) => setTimeout(resolve, 5000));

    return { jobName: job.name, jobId: job.id };
  }
}
