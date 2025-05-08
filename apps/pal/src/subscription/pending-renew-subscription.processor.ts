import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_RENEW_SUBSCRIPTION,
  CRON_RENEW_SUBSCRIPTION,
} from "src/config/constants";

import { SubscriptionScheduleService } from "./subscription.schedule.service";

@Processor(CRON_RENEW_SUBSCRIPTION)
@Injectable()
export class PendingRenewSubscriptionProcessor implements OnModuleInit {
  constructor(
    private readonly subscriptionScheduleService: SubscriptionScheduleService,
    @InjectQueue(CRON_RENEW_SUBSCRIPTION)
    private readonly queue: Queue,
  ) {}

  async onModuleInit() {
    // eslint-disable-next-line no-console -- for debugging
    console.log(`Scheduling hourly job: ${ACTION_RENEW_SUBSCRIPTION}`);
    // 每小时执行一次
    await this.queue.add(
      ACTION_RENEW_SUBSCRIPTION,
      {},
      { repeat: { cron: "0 * * * *" } },
    );
  }

  @Process(ACTION_RENEW_SUBSCRIPTION)
  async renewSubscriptionAction(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");
      await this.subscriptionScheduleService.renewSubscription();
      job.log("renewSubscription executed");
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
