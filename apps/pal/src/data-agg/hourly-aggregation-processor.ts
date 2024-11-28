import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { DataAggScheduleService } from './data-agg.schedule.service';

@Processor('hourly-aggregation-processor')
export class HourlyAggregationProcessor {
  constructor(
    private readonly dataAggScheduleService: DataAggScheduleService,
  ) {}

  @Process('aggregate-hourly-action')
  async handleHourlyAggregation(job: Job) {
    const { startTime } = job.data;
    await this.dataAggScheduleService.aggregateData(startTime);
  }
}
