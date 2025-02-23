import { Controller, Get, Post, Body } from '@nestjs/common';

import { JobService } from './job.service';

@Controller('job')
export class JobController {
  constructor(private readonly jobService: JobService) {}

  @Post('add')
  async addJob(@Body() data: any) {
    return this.jobService.addJob(data);
  }

  @Get('list')
  async getJobs() {
    return this.jobService.getJobs();
  }
}
