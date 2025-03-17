import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

import { CronResult } from 'src/common';
import {
  CRON_ACCESS_POLICY_SYNC_ACTION,
  CRON_AGGREGATE_HOURLY_ACTION,
  CRON_RENEW_SUBSCRIPTION_ACTION,
  CRON_SAVE_TO_DISK_ACTION,
} from 'src/config/constants';

import { CronService } from './cron.service';

@Processor('cron-queue')
export class CronProcessor extends WorkerHost {
  constructor(private readonly cronService: CronService) {
    super();
  }
  private readonly logger = new Logger(CronProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    console.log(`Processing job ${job.id} of type ${job.name}`);
    console.log('Data:', job.data);

    let result: CronResult | null = null;
    switch (job.name) {
      case CRON_AGGREGATE_HOURLY_ACTION:
        result = await this.cronService.execAggregateDataJob();
        break;
      case CRON_RENEW_SUBSCRIPTION_ACTION:
        result = await this.cronService.execRenewSubscriptionJob();
        break;
      case CRON_ACCESS_POLICY_SYNC_ACTION:
        result = await this.cronService.execSyncAccessPolicyJob();
        break;
      case CRON_SAVE_TO_DISK_ACTION:
        result = await this.cronService.execBackupDeviceLogJob();
        break;
      default:
        break;
    }

    return { jobName: job.name, jobId: job.id, result };
  }
}
