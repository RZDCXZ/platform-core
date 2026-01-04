import { InjectQueue, Process, Processor } from "@nestjs/bull";
import { Injectable, OnModuleInit } from "@nestjs/common";
import { Job, Queue } from "bull";

import { JobResult } from "src/common/job-result";
import {
  ACTION_AGGREGATE_HOURLY,
  CRON_AGGREGATE_HOURLY,
} from "src/config/constants";

import { DataAggScheduleService } from "./data-agg.schedule.service";

interface HourlyAggregationJobData {
  startTime?: string | Date;
  endTime?: string | Date;
}

@Processor(CRON_AGGREGATE_HOURLY)
@Injectable()
export class HourlyAggregationProcessor implements OnModuleInit {
  constructor(
    private readonly dataAggScheduleService: DataAggScheduleService,
    @InjectQueue(CRON_AGGREGATE_HOURLY)
    private readonly queue: Queue<HourlyAggregationJobData>,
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
  async handleHourlyAggregation(job: Job<HourlyAggregationJobData>) {
    const result: JobResult = {
      success: true,
      message: "ok",
    };

    try {
      job.log("job started");

      // 从job数据中获取可选的时间参数
      const { startTime, endTime } = job.data || {};
      const parsedStartTime = startTime ? new Date(startTime) : undefined;
      const parsedEndTime = endTime ? new Date(endTime) : undefined;

      if (parsedStartTime) {
        job.log(`Using custom start time: ${parsedStartTime.toISOString()}`);
      }
      if (parsedEndTime) {
        job.log(`Using custom end time: ${parsedEndTime.toISOString()}`);
      }

      const aggregationResult =
        await this.dataAggScheduleService.hourlyAggregation(
          parsedStartTime,
          parsedEndTime,
        );

      // 记录聚合结果
      job.log(
        `Aggregation completed: ${aggregationResult.successfulHours}/${aggregationResult.processedHours} hours processed successfully`,
      );

      if (aggregationResult.totalErrors > 0) {
        job.log(
          `Warning: ${aggregationResult.totalErrors} errors occurred during aggregation`,
        );
        result.message = `Completed with ${aggregationResult.totalErrors} errors`;
        result.data = aggregationResult;
      } else {
        job.log("All hours processed successfully");
      }

      job.log("job finished");
    } catch (e) {
      result.success = false;
      result.message = (e as any).message;
    }
    return result;
  }
}
