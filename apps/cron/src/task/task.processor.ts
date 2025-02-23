import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('task-queue')
export class TaskProcessor extends WorkerHost {
  async process(job: Job<any, any, string>): Promise<any> {
    console.log(`Processing job ${job.id} of type ${job.name}`);
    console.log('Data:', job.data);

    // 模拟一些处理时间
    await new Promise((resolve) => setTimeout(resolve, 3000));

    return { processed: true, jobId: job.id };
  }
}
