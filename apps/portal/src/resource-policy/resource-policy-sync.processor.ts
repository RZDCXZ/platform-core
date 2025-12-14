import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { LoggerService } from "@repo/shared-module/logger/logger.service";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_RESOURCE_POLICY_SYNC,
  CRON_RESOURCE_POLICY_SYNC,
} from "src/config/constants";

import { ResourcePolicyScheduleService } from "./resource-policy.schedule.service";

@Processor(CRON_RESOURCE_POLICY_SYNC)
@Injectable()
export class ResourcePolicySyncProcessor implements OnModuleInit {
  constructor(
    private readonly resourcePolicyScheduleService: ResourcePolicyScheduleService,
    @InjectQueue(CRON_RESOURCE_POLICY_SYNC) private readonly queue: Queue,
    private logger: LoggerService,
  ) {
    this.logger.setContext(ResourcePolicySyncProcessor.name);
  }

  async onModuleInit() {
    this.logger.log(`Scheduling hourly job: ${ACTION_RESOURCE_POLICY_SYNC}`);
    await this.queue.add(
      ACTION_RESOURCE_POLICY_SYNC,
      {},
      {
        repeat: {
          cron: "0 * * * *",
        },
      },
    ); // 默认每小时执行一次
  }

  @Process(ACTION_RESOURCE_POLICY_SYNC)
  async syncResourcePolicyAction(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");
      await this.resourcePolicyScheduleService.syncResourcePolicyData();
      job.log("syncResourcePolicyData executed");
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
