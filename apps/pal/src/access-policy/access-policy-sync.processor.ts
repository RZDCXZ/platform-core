import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_ACCESS_POLICY_SYNC,
  CRON_ACCESS_POLICY_SYNC,
} from "src/config/constants";
import { settings } from "src/config/settings";

import { AccessPolicyScheduleService } from "./access-policy.schedule.service";

@Processor(CRON_ACCESS_POLICY_SYNC)
@Injectable()
export class AccessPolicySyncProcessor implements OnModuleInit {
  constructor(
    private readonly accessPolicyScheduleService: AccessPolicyScheduleService,
    @InjectQueue(CRON_ACCESS_POLICY_SYNC) private readonly queue: Queue,
  ) {}

  async onModuleInit() {
    // eslint-disable-next-line no-console -- for debugging
    console.log(`Scheduling hourly job: ${ACTION_ACCESS_POLICY_SYNC}`);
    await this.queue.add(
      ACTION_ACCESS_POLICY_SYNC,
      {},
      {
        repeat: {
          cron: settings.accessPolicy.cron.replace(/^["']|["']$/g, ""),
        },
      },
    ); // 默认每小时执行一次
  }

  @Process(ACTION_ACCESS_POLICY_SYNC)
  async syncAccessPolicyAction(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");
      await this.accessPolicyScheduleService.syncAccessPolicyData();
      job.log("syncAccessPolicyData executed");
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
