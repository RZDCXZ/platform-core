import { Controller, Delete, Get, Param } from '@nestjs/common';

import { CronService } from './cron.service';

@Controller('cron')
export class CronController {
  constructor(private readonly cronService: CronService) {}

  @Get('list')
  async getAllJobs() {
    return await this.cronService.getJobs();
  }

  @Delete('delete/:key')
  async removeJob(@Param('key') key: string) {
    return await this.cronService.removeJob(key);
  }
}
