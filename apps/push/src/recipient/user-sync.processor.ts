import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common";
import {
  ACTION_RECIPIENT_USER_SYNC,
  CRON_RECIPIENT_USER_SYNC,
} from "src/config/constants";

import { UserSyncScheduleService } from "./user-sync.schedule.service";

@Processor(CRON_RECIPIENT_USER_SYNC)
@Injectable()
export class UserSyncProcessor implements OnModuleInit {
  constructor(
    private readonly userSyncScheduleService: UserSyncScheduleService,
    @InjectQueue(CRON_RECIPIENT_USER_SYNC) private readonly queue: Queue,
  ) {}

  async onModuleInit() {
    // eslint-disable-next-line no-console -- for debugging
    console.log(`Scheduling hourly job: ${ACTION_RECIPIENT_USER_SYNC}`);
    await this.queue.add(
      ACTION_RECIPIENT_USER_SYNC,
      {},
      {
        repeat: { cron: "0 * * * *" },
      },
    ); // 每小时执行一次
  }

  @Process(ACTION_RECIPIENT_USER_SYNC)
  async syncUserAction(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");
      await this.userSyncScheduleService.syncUserData();
      job.log("syncUserData executed");
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
