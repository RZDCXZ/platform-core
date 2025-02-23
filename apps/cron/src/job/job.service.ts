import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class JobService {
  constructor(@InjectQueue('job-queue') private taskQueue: Queue) {}

  async addJob(data: any) {
    const job = await this.taskQueue.add('job', data);
    return { jobId: job.id };
  }

  async getJobs() {
    const jobs = await this.taskQueue.getJobs([
      'waiting',
      'active',
      'completed',
      'failed',
    ]);
    return jobs.map((job) => ({
      id: job.id,
      name: job.name,
      data: job.data,
      state: job.state,
    }));
  }
}
