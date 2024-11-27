import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { Public } from './auth';

class HealthCheckResult {
  message: string;
}

@Public()
@ApiTags('health')
@Controller('/hello')
export class HelloController {
  /**
   * health check
   */
  @Get()
  getHello(): HealthCheckResult {
    return { message: 'Hello World!' };
  }
}
