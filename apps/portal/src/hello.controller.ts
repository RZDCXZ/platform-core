import { Controller, Get } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiOperation,
  ApiProperty,
  ApiTags,
} from "@nestjs/swagger";

import { Public } from "@repo/shared-module/common/metadata";

class HealthCheckResult {
  @ApiProperty({
    name: "message",
    type: "string",
  })
  message!: string;
}

@Public()
@ApiTags("health")
@Controller("/hello")
export class HelloController {
  /**
   * health check
   */
  @ApiOperation({
    operationId: "hello",
    summary: "Retrieve a hello message for health check.",
  })
  @ApiOkResponse({
    description: "Returns a health check result with a greeting message.",
    type: HealthCheckResult,
  })
  @Get()
  getHello(): HealthCheckResult {
    return { message: "Hello World!" };
  }
}
