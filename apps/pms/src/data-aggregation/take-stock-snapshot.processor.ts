import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_TAKE_STOCK_SNAPSHOT,
  CRON_TAKE_STOCK_SNAPSHOT,
} from "src/config/constants";

import { DataAggregationScheduleService } from "./data-aggregation.schedule.service";

@Processor(CRON_TAKE_STOCK_SNAPSHOT)
@Injectable()
export class TakeStockSnapshotProcessor implements OnModuleInit {
  constructor(
    private readonly dataAggregationScheduleService: DataAggregationScheduleService,
    @InjectQueue(CRON_TAKE_STOCK_SNAPSHOT) private readonly queue: Queue,
  ) {}

  async onModuleInit() {
    // eslint-disable-next-line no-console -- 仅用于调试
    console.log(`Scheduling hourly job: ${CRON_TAKE_STOCK_SNAPSHOT}`);
    await this.queue.add(
      ACTION_TAKE_STOCK_SNAPSHOT,
      {},
      {
        repeat: { cron: "0 * * * *" },
      },
    ); // 每小时执行一次
  }

  @Process(ACTION_TAKE_STOCK_SNAPSHOT)
  async taskStockSnapshot(job: Job): Promise<JobResult> {
    const result: JobResult = {
      success: true,
      message: "ok",
    };
    try {
      job.log("job started");
      await this.dataAggregationScheduleService.takeStockSnapshot();
      job.log("takeStockSnapshot executed");
      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
