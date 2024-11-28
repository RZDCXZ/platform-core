import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';

import { DataAggregationService } from './data-aggregation.service';

@Processor('hourly-char-agg-actions')
export class HourlyCharAggProcessor {
  constructor(
    private readonly dataAggregationService: DataAggregationService,
  ) {}

  @Process('agg-hourly-char-action')
  async executeGeneration(job: Job) {
    const { startTime } = job.data;
    await this.dataAggregationService.generateHourlyCharAggData(startTime);
  }
}
