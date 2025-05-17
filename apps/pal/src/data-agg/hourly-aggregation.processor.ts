import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_AGGREGATE_HOURLY,
  CRON_AGGREGATE_HOURLY,
} from "src/config/constants";

import { DataAggScheduleService } from "./data-agg.schedule.service";

@Processor(CRON_AGGREGATE_HOURLY)
@Injectable()
export class HourlyAggregationProcessor implements OnModuleInit {
  constructor(
    private readonly dataAggScheduleService: DataAggScheduleService,
    @InjectQueue(CRON_AGGREGATE_HOURLY) private readonly queue: Queue,
  ) {}

  async onModuleInit() {
    // eslint-disable-next-line no-console -- for debugging
    console.log(`Scheduling hourly job: ${ACTION_AGGREGATE_HOURLY}`);
    // 每小时执行一次
    await this.queue.add(
      ACTION_AGGREGATE_HOURLY,
      {},
      { repeat: { cron: "0 * * * *" } },
    );
  }

  @Process(ACTION_AGGREGATE_HOURLY)
  async handleHourlyAggregation(job: Job) {
    const result: JobResult = {
      success: true,
      message: "ok",
    };

    try {
      job.log("job started");
      await this.dataAggScheduleService.hourlyAggregation();
      job.log("hourlyAggregation executed");
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
